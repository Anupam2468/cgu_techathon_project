import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Stream;

/**
 * Zero-dependency Java 21 LTS SHA-256 &amp; Merkle-root dataset integrity verifier
 * for the SatyaSetu Integrity Atlas.
 */
public final class IntegrityVerifier {

  private static final int DEFAULT_PORT = 8091;
  private static final String DEFAULT_MANIFEST_NAME = "manifest.sha256.json";
  private static final String CORS_ORIGIN = "http://localhost:3000";

  private IntegrityVerifier() {}

  public record FileDigest(String path, String sha256, long bytes) {}

  public record VerificationManifest(
      String generatedAt,
      String algorithm,
      String rootDir,
      int fileCount,
      String merkleRoot,
      boolean verified,
      List<FileDigest> files) {}

  public static void main(String[] args) throws Exception {
    if (args.length == 0) {
      printUsage();
      System.exit(1);
    }

    switch (args[0]) {
      case "--self-test" -> runSelfTest();
      case "--verify" -> handleVerifyCli(args);
      case "--serve" -> handleServeCli(args);
      default -> {
        System.err.println("Unknown flag: " + args[0]);
        printUsage();
        System.exit(1);
      }
    }
  }

  private static void printUsage() {
    System.err.println("Usage:");
    System.err.println("  IntegrityVerifier --verify <dir> [--out <manifest_path>]");
    System.err.println("  IntegrityVerifier --self-test");
    System.err.println("  IntegrityVerifier --serve <dir> [port]");
  }

  private static void handleVerifyCli(String[] args) throws IOException {
    if (args.length < 2) {
      printUsage();
      System.exit(1);
    }
    Path targetDir = Paths.get(args[1]).toAbsolutePath().normalize();
    Path outPath = targetDir.resolve(DEFAULT_MANIFEST_NAME);
    for (int i = 2; i < args.length; i++) {
      if ("--out".equals(args[i]) && i + 1 < args.length) {
        outPath = Paths.get(args[++i]).toAbsolutePath().normalize();
      } else {
        System.err.println("Invalid argument: " + args[i]);
        printUsage();
        System.exit(1);
      }
    }

    VerificationManifest manifest = verifyAndWriteManifest(targetDir, outPath);
    System.out.printf(
        Locale.ROOT,
        "Verified %d dataset files in %s | merkleRoot=%s | manifest=%s%n",
        manifest.fileCount(),
        targetDir,
        manifest.merkleRoot(),
        outPath);
  }

  private static void handleServeCli(String[] args) throws IOException {
    if (args.length < 2) {
      printUsage();
      System.exit(1);
    }
    Path datasetDir = Paths.get(args[1]).toAbsolutePath().normalize();
    ensureDirectory(datasetDir);
    int port = DEFAULT_PORT;
    if (args.length >= 3) {
      port = Integer.parseInt(args[2]);
    }
    startServer(datasetDir, port);
  }

  public static VerificationManifest verifyAndWriteManifest(Path targetDir, Path outPath)
      throws IOException {
    ensureDirectory(targetDir);
    Path normalizedOut = outPath.toAbsolutePath().normalize();

    VerificationManifest manifest = buildManifest(targetDir, normalizedOut);
    if (normalizedOut.getParent() != null) {
      Files.createDirectories(normalizedOut.getParent());
    }
    String json = toManifestJson(manifest);
    Files.writeString(normalizedOut, json, StandardCharsets.UTF_8);

    // Re-read and verify integrity against live disk state.
    String written = Files.readString(normalizedOut, StandardCharsets.UTF_8);
    VerificationManifest recomputed = buildManifest(targetDir, normalizedOut);
    if (!recomputed.merkleRoot().equals(manifest.merkleRoot())
        || !written.contains(recomputed.merkleRoot())) {
      throw new IllegalStateException("Integrity verification failed immediately after write.");
    }
    return recomputed;
  }

  public static VerificationManifest buildManifest(Path targetDir, Path excludeManifestPath)
      throws IOException {
    ensureDirectory(targetDir);
    Path normalizedDir = targetDir.toAbsolutePath().normalize();
    Path excluded =
        excludeManifestPath != null ? excludeManifestPath.toAbsolutePath().normalize() : null;

    List<Path> datasetFiles = new ArrayList<>();
    try (Stream<Path> walk = Files.walk(normalizedDir)) {
      walk.filter(Files::isRegularFile)
          .filter(p -> isDatasetFile(p, normalizedDir, excluded))
          .forEach(datasetFiles::add);
    }

    List<FileDigest> digests = new ArrayList<>(datasetFiles.size());
    for (Path file : datasetFiles) {
      String relPath = normalizedDir.relativize(file).toString().replace('\\', '/');
      byte[] content = Files.readAllBytes(file);
      digests.add(new FileDigest(relPath, sha256Hex(content), content.length));
    }
    digests.sort(Comparator.comparing(FileDigest::path));

    String merkleRoot = computeMerkleRoot(digests);
    return new VerificationManifest(
        Instant.now().toString(),
        "SHA-256",
        normalizedDir.toString().replace('\\', '/'),
        digests.size(),
        merkleRoot,
        true,
        List.copyOf(digests));
  }

  private static boolean isDatasetFile(Path file, Path rootDir, Path explicitExcluded) {
    Path normalized = file.toAbsolutePath().normalize();
    if (explicitExcluded != null && normalized.equals(explicitExcluded)) {
      return false;
    }
    String name = normalized.getFileName().toString().toLowerCase(Locale.ROOT);
    if (DEFAULT_MANIFEST_NAME.equals(name) && normalized.getParent().equals(rootDir)) {
      return false;
    }
    return name.endsWith(".ts") || name.endsWith(".json");
  }

  private static void ensureDirectory(Path dir) throws IOException {
    if (!Files.exists(dir) || !Files.isDirectory(dir)) {
      throw new IOException("Dataset directory does not exist or is not a directory: " + dir);
    }
  }

  public static String computeMerkleRoot(List<FileDigest> entries) {
    if (entries == null || entries.isEmpty()) {
      return sha256Hex(new byte[0]);
    }
    List<FileDigest> sorted = new ArrayList<>(entries);
    sorted.sort(Comparator.comparing(FileDigest::path));

    List<byte[]> level = new ArrayList<>(sorted.size());
    for (FileDigest entry : sorted) {
      String leafPayload = "leaf:" + entry.path() + ":" + entry.sha256();
      level.add(sha256Bytes(leafPayload.getBytes(StandardCharsets.UTF_8)));
    }

    byte[] nodePrefix = "node:".getBytes(StandardCharsets.UTF_8);
    while (level.size() > 1) {
      List<byte[]> next = new ArrayList<>((level.size() + 1) / 2);
      for (int i = 0; i < level.size(); i += 2) {
        byte[] left = level.get(i);
        byte[] right = (i + 1 < level.size()) ? level.get(i + 1) : left;
        byte[] combined = new byte[nodePrefix.length + left.length + right.length];
        System.arraycopy(nodePrefix, 0, combined, 0, nodePrefix.length);
        System.arraycopy(left, 0, combined, nodePrefix.length, left.length);
        System.arraycopy(right, 0, combined, nodePrefix.length + left.length, right.length);
        next.add(sha256Bytes(combined));
      }
      level = next;
    }
    return toHex(level.get(0));
  }

  public static String sha256Hex(byte[] input) {
    return toHex(sha256Bytes(input));
  }

  private static byte[] sha256Bytes(byte[] input) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      return digest.digest(input);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 unavailable in JVM", e);
    }
  }

  private static String toHex(byte[] bytes) {
    StringBuilder sb = new StringBuilder(bytes.length * 2);
    for (byte b : bytes) {
      sb.append(Character.forDigit((b >> 4) & 0xF, 16));
      sb.append(Character.forDigit(b & 0xF, 16));
    }
    return sb.toString();
  }

  private static void startServer(Path datasetDir, int port) throws IOException {
    HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
    server.createContext(
        "/health",
        exchange -> {
          if (handleCorsPreflight(exchange)) {
            return;
          }
          if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
          }
          VerificationManifest manifest =
              buildManifest(datasetDir, datasetDir.resolve(DEFAULT_MANIFEST_NAME));
          String json =
              "{\n"
                  + "  \"status\": \"ok\",\n"
                  + "  \"service\": \"audit-verifier\",\n"
                  + "  \"algorithm\": \"SHA-256\",\n"
                  + "  \"datasetDir\": \""
                  + escapeJson(manifest.rootDir())
                  + "\",\n"
                  + "  \"fileCount\": "
                  + manifest.fileCount()
                  + ",\n"
                  + "  \"merkleRoot\": \""
                  + escapeJson(manifest.merkleRoot())
                  + "\"\n"
                  + "}\n";
          sendJson(exchange, 200, json);
        });

    server.createContext(
        "/manifest",
        exchange -> {
          if (handleCorsPreflight(exchange)) {
            return;
          }
          if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
          }
          VerificationManifest manifest =
              buildManifest(datasetDir, datasetDir.resolve(DEFAULT_MANIFEST_NAME));
          sendJson(exchange, 200, toManifestJson(manifest));
        });

    server.createContext(
        "/",
        exchange -> {
          if (handleCorsPreflight(exchange)) {
            return;
          }
          sendJson(exchange, 404, "{\"error\":\"Not found\"}");
        });

    server.setExecutor(null);
    server.start();
    System.out.printf(
        Locale.ROOT,
        "IntegrityVerifier HTTP server listening on http://localhost:%d (dir=%s)%n",
        port,
        datasetDir);
  }

  private static boolean handleCorsPreflight(HttpExchange exchange) throws IOException {
    Headers headers = exchange.getResponseHeaders();
    headers.set("Access-Control-Allow-Origin", CORS_ORIGIN);
    headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
      exchange.sendResponseHeaders(204, -1);
      exchange.close();
      return true;
    }
    return false;
  }

  private static void sendJson(HttpExchange exchange, int statusCode, String body)
      throws IOException {
    byte[] payload = body.getBytes(StandardCharsets.UTF_8);
    Headers headers = exchange.getResponseHeaders();
    headers.set("Content-Type", "application/json; charset=utf-8");
    exchange.sendResponseHeaders(statusCode, payload.length);
    try (OutputStream os = exchange.getResponseBody()) {
      os.write(payload);
    }
  }

  public static String toManifestJson(VerificationManifest manifest) {
    StringBuilder sb = new StringBuilder();
    sb.append("{\n");
    sb.append("  \"generatedAt\": \"").append(escapeJson(manifest.generatedAt())).append("\",\n");
    sb.append("  \"algorithm\": \"").append(escapeJson(manifest.algorithm())).append("\",\n");
    sb.append("  \"rootDir\": \"").append(escapeJson(manifest.rootDir())).append("\",\n");
    sb.append("  \"fileCount\": ").append(manifest.fileCount()).append(",\n");
    sb.append("  \"merkleRoot\": \"").append(escapeJson(manifest.merkleRoot())).append("\",\n");
    sb.append("  \"verified\": ").append(manifest.verified()).append(",\n");
    sb.append("  \"files\": [");
    if (!manifest.files().isEmpty()) {
      sb.append('\n');
      for (int i = 0; i < manifest.files().size(); i++) {
        FileDigest f = manifest.files().get(i);
        sb.append("    {")
            .append("\"path\": \"")
            .append(escapeJson(f.path()))
            .append("\", \"sha256\": \"")
            .append(escapeJson(f.sha256()))
            .append("\", \"bytes\": ")
            .append(f.bytes())
            .append("}");
        if (i + 1 < manifest.files().size()) {
          sb.append(',');
        }
        sb.append('\n');
      }
      sb.append("  ");
    }
    sb.append("]\n");
    sb.append("}\n");
    return sb.toString();
  }

  private static String escapeJson(String value) {
    StringBuilder sb = new StringBuilder(value.length());
    for (int i = 0; i < value.length(); i++) {
      char c = value.charAt(i);
      switch (c) {
        case '\\' -> sb.append("\\\\");
        case '"' -> sb.append("\\\"");
        case '\n' -> sb.append("\\n");
        case '\r' -> sb.append("\\r");
        case '\t' -> sb.append("\\t");
        default -> {
          if (c < 0x20) {
            sb.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
          } else {
            sb.append(c);
          }
        }
      }
    }
    return sb.toString();
  }

  private static void assertEquals(Object expected, Object actual, String label) {
    if (!Objects.equals(expected, actual)) {
      throw new AssertionError(label + " failed: expected=" + expected + " actual=" + actual);
    }
  }

  private static void assertTrue(boolean condition, String label) {
    if (!condition) {
      throw new AssertionError(label + " failed: expected true");
    }
  }

  public static void runSelfTest() throws IOException {
    // 1. Known NIST/FIPS SHA-256 test vectors
    assertEquals(
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        sha256Hex(new byte[0]),
        "SHA-256 empty vector");
    assertEquals(
        "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
        sha256Hex("abc".getBytes(StandardCharsets.UTF_8)),
        "SHA-256 abc vector");

    // 2. Empty Merkle tree matches empty SHA-256
    assertEquals(sha256Hex(new byte[0]), computeMerkleRoot(List.of()), "Empty Merkle root");

    // 3. Order-independent sorted Merkle root + odd/even tree sizes
    FileDigest a = new FileDigest("a.json", sha256Hex("1".getBytes(StandardCharsets.UTF_8)), 1);
    FileDigest b = new FileDigest("b.ts", sha256Hex("2".getBytes(StandardCharsets.UTF_8)), 1);
    FileDigest c = new FileDigest("sub/c.json", sha256Hex("3".getBytes(StandardCharsets.UTF_8)), 1);

    String rootOrdered = computeMerkleRoot(List.of(a, b, c));
    String rootShuffled = computeMerkleRoot(List.of(c, a, b));
    assertEquals(rootOrdered, rootShuffled, "Sorted Merkle determinism");
    assertEquals(64, rootOrdered.length(), "Merkle hex length");

    // 4. Sensitivity to content and path mutations
    FileDigest bModified =
        new FileDigest("b.ts", sha256Hex("2x".getBytes(StandardCharsets.UTF_8)), 2);
    FileDigest bRenamed = new FileDigest("b2.ts", b.sha256(), 1);
    assertTrue(!rootOrdered.equals(computeMerkleRoot(List.of(a, bModified, c))), "Content mutation");
    assertTrue(!rootOrdered.equals(computeMerkleRoot(List.of(a, bRenamed, c))), "Path mutation");

    // 5. End-to-end temp directory --verify & tamper detection
    Path tempDir = Files.createTempDirectory("satyasetu_verifier_test_");
    try {
      Path metricsTs = tempDir.resolve("metrics.ts");
      Path subDir = tempDir.resolve("nested");
      Files.createDirectories(subDir);
      Path caveatsJson = subDir.resolve("caveats.json");
      Path ignoredTxt = tempDir.resolve("notes.txt");

      Files.writeString(metricsTs, "export const CPI = 39;\n", StandardCharsets.UTF_8);
      Files.writeString(caveatsJson, "{\"count\": 8}\n", StandardCharsets.UTF_8);
      Files.writeString(ignoredTxt, "ignored\n", StandardCharsets.UTF_8);

      Path manifestOut = tempDir.resolve(DEFAULT_MANIFEST_NAME);
      VerificationManifest m1 = verifyAndWriteManifest(tempDir, manifestOut);
      assertEquals(2, m1.fileCount(), "Only .ts and .json included");
      assertTrue(Files.exists(manifestOut), "Manifest file written");

      // Re-verifying with existing manifest inside tempDir must yield identical Merkle root
      VerificationManifest m2 = verifyAndWriteManifest(tempDir, manifestOut);
      assertEquals(m1.merkleRoot(), m2.merkleRoot(), "Idempotent re-verification");

      // Tampering a dataset file changes Merkle root
      Files.writeString(metricsTs, "export const CPI = 40;\n", StandardCharsets.UTF_8);
      VerificationManifest mTampered = buildManifest(tempDir, manifestOut);
      assertTrue(
          !m1.merkleRoot().equals(mTampered.merkleRoot()),
          "Tampering detected by Merkle root change");
    } finally {
      try (Stream<Path> walk = Files.walk(tempDir)) {
        walk.sorted(Comparator.reverseOrder())
            .forEach(
                p -> {
                  try {
                    Files.deleteIfExists(p);
                  } catch (IOException ignored) {
                    // best-effort cleanup
                  }
                });
      }
    }

    System.out.println("IntegrityVerifier --self-test PASSED (5/5 test suites)");
  }
}
