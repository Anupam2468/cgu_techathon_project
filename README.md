# SatyaSetu — CGU Anti-Corruption Techkathon Project

Repository containing both deliverables for **Team CivicShield** (C. V. Raman Global University, Odisha):

1. **SatyaSetu Techkathon Pitch Deck** (`SatyaSetu_AntiCorruption_Techkathon.pptx`) — generated programmatically from the official Techkathon template with preserved slide masters, typography, and institutional logos.
2. **Integrity Atlas (2026–2031)** — a polyglot Civic Ledger web platform, AI Evidence Analyst, and SHA-256 Merkle provenance verifier grounded in Indian anti-corruption & Digital Public Infrastructure (DPI) data.

---

## Part 1: SatyaSetu Techkathon Pitch Deck

### Key Files
- [`SatyaSetu_AntiCorruption_Techkathon.pptx`](SatyaSetu_AntiCorruption_Techkathon.pptx) — final presentation deck.
- [`build_satyasetu_ppt.py`](build_satyasetu_ppt.py) — Python (`python-pptx`) generator script that clones the official template 1-to-1 (navy/gold palette, Playfair Display + Inter typography, borders, and layouts).
- [`assets/logos/`](assets/logos/) — extracted official institutional logos (`cgu_odisha_logo.png`, `nss_logo.png`, `cse_society_logo.png`, `cse_hex_backdrop.png`).

### Team CivicShield Roster
| Name | Registration No. | Role |
| :--- | :--- | :--- |
| **Anupam Kumar Mandal** | `2501020654` | Team Lead · AI & Graph Analytics |
| **Rounak Prasad Gupta** | `2501020268` | Backend & Zero-Trust Security |
| **Rishika Kumari** | `2501020258` | Policy Research & Civic UX |
| **Vivek Lekhak** | `2501020385` | Cryptography, OCDS & Cloud |

---

## Part 2: Integrity Atlas (2026–2031) Polyglot Enterprise Prototype

### Architecture Overview
| Layer | Stack | Path | Port |
| :--- | :--- | :--- | :--- |
| **Civic Ledger Web App** | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Zod, Recharts, D3, Zustand, `nuqs` | [`apps/web/`](apps/web/) | `3000` |
| **AI Evidence Analyst** | Python FastAPI, `google-antigravity` SDK (`LocalOpenAIAgentConfig`), Ollama probe + deterministic fallback | [`services/ai-analyst/`](services/ai-analyst/) | `8090` |
| **Audit & Provenance Verifier** | Zero-dependency Java 21 LTS SHA-256 & Merkle-root CLI + HTTP service | [`services/audit-verifier/`](services/audit-verifier/) | `8091` |
| **Security & Static Analysis** | Cloud Firestore strict read-only rules & multi-language SonarQube config | [`firestore.rules`](firestore.rules), [`sonar-project.properties`](sonar-project.properties) | — |

---

### 1. Civic Ledger Web App (`apps/web/`)

#### Design System ("Civic Ledger")
Defined in [`apps/web/src/app/globals.css`](apps/web/src/app/globals.css) using semantic CSS custom properties (with `.dark` mode equivalents and `prefers-reduced-motion` support):
- **Surfaces & Ink**: `--paper` (`#FAF8F5`), `--paper-2` (`#F5F2EB`), `--card` (`#FFFFFF`), `--line` (`#E7E1D6`), `--ink` (`#1C1917`), `--ink-2` (`#57534E`), `--ink-3` (`#78716C`)
- **Institutional Navy**: `--navy-900` (`#14253D`), `--navy-700` (`#1E3A5F`), `--navy-100` (`#E6ECF4`)
- **Trajectory & Epistemic Tokens**: `--worsening` (`#B42318`), `--plateau` (`#B45309`), `--easing` (`#2E6F65`), `--contested` (`#6B5B95`, paired with diagonal hatch `.bg-contested-hatch` / `<pattern id="contested-hatch">`)
- **Indian Numbering (`en-IN`)**: Handled by [`apps/web/src/lib/format.ts`](apps/web/src/lib/format.ts) (`₹74,782 cr`, lakh/crore grouping, international billion/trillion equivalents, and screen-reader delta expansion).

#### Routes
- `/` — Pulse Overview (CPI Bullet Gauge, Divergence Strip, 1,000-dot Funnel Teaser, FTSC Cost vs. Fake GST ITC ratio)
- `/diagnosis` — Structural Bifurcation Overview (`/diagnosis/anatomy`, `/diagnosis/arenas`, `/diagnosis/velocity`)
- `/states` — State-level ACB Enforcement Atlas with Survey-of-India-compliant map, scatter plot, and sortable table
- `/accountability` — Multi-stage Enforcement Funnels (ED PMLA, Lokpal, NCRP, CBI) & interactive FTSC Court Capacity Simulator
- `/blueprint` & `/blueprint/[domainId]` — 6-Domain Institutional Reform Blueprint (`d1`–`d6`) & Problem-to-Fix Crosswalk Matrix
- `/roadmap` — 2026–2031 Phased Roadmap (`H1`–`H3`) & KPI Bullet Charts
- `/evidence` — Canonical Sources Ledger, 8 Methodological Caveats, Bilingual Glossary, Citation Export, and SHA-256 Provenance Panel (`/manifest.sha256.json`)

#### Updating Canonical Datasets (`apps/web/src/data/*.ts`)
All canonical datasets live under [`apps/web/src/data/`](apps/web/src/data/) (`schemas.ts`, `sources.ts`, `caveats.ts`, `metrics.ts`, `domains.ts`, `states.ts`, `funnels.ts`, `glossary.ts`, `index.ts`) and are validated at import time with **Zod**:
1. Edit the relevant `.ts` dataset file while ensuring all `sourceIds`, `domainIds`, and `metricIds` resolve cleanly.
2. Regenerate the SHA-256 provenance manifest for the Evidence panel:
   ```powershell
   java -cp services/audit-verifier IntegrityVerifier --verify apps/web/src/data --out apps/web/public/manifest.sha256.json
   ```
3. Run verification in `apps/web/`:
   ```powershell
   npx tsc --noEmit
   npm test
   npm run build
   ```

---

### 2. Python Antigravity AI Analyst (`services/ai-analyst/`)

FastAPI microservice ([`services/ai-analyst/main.py`](services/ai-analyst/main.py)) powered by `google-antigravity` (`Agent`, `LocalOpenAIAgentConfig`, `CapabilitiesConfig`) probing a local Ollama instance (`OLLAMA_URL`, default `http://localhost:11434`). When Ollama is unreachable or errors, it degrades seamlessly to deterministic tool-grounded citation synthesis via [`services/ai-analyst/analyst_data.py`](services/ai-analyst/analyst_data.py).

```powershell
# Run unit tests (7 tests covering offline fallback, online probe, and data lookups)
python -m unittest services/ai-analyst/test_analyst.py -v
```

---

### 3. Java 21 SHA-256 Merkle Audit Verifier (`services/audit-verifier/`)

Zero-dependency Java 21 LTS verifier ([`services/audit-verifier/IntegrityVerifier.java`](services/audit-verifier/IntegrityVerifier.java)) computing per-file SHA-256 digests and a deterministic Merkle root across `apps/web/src/data/`:

```powershell
# Compile
javac -Xlint:all services/audit-verifier/IntegrityVerifier.java

# Run built-in self-tests (5/5 test suites)
java -cp services/audit-verifier IntegrityVerifier --self-test

# Generate / verify manifest for apps/web/public/manifest.sha256.json
java -cp services/audit-verifier IntegrityVerifier --verify apps/web/src/data --out apps/web/public/manifest.sha256.json
```

---

### 4. Governance, Security & Static Analysis Config
- [`firestore.rules`](firestore.rules) — Strict read-only Cloud Firestore security rules for the 6 non-PII public research collections (`metrics`, `sources`, `domains`, `reforms`, `caveats`, `provenance_manifests`); all client writes and unlisted paths are denied.
- [`sonar-project.properties`](sonar-project.properties) — Multi-language SonarQube project configuration covering TypeScript/Next.js (`apps/web/src`), Python (`services/ai-analyst`), and Java 21 (`services/audit-verifier`).

---

### 5. Launch Instructions (`start-atlas.ps1`)

Make sure dependencies are installed first (`npm install` in `apps/web/`, `pip install -r services/ai-analyst/requirements.txt`), then launch the full polyglot stack from the repository root:

```powershell
./start-atlas.ps1
```

Optional port overrides:
```powershell
./start-atlas.ps1 -VerifierPort 8091 -AnalystPort 8090 -WebPort 3000
```

Endpoints started:
- **Next.js Web App**: `http://localhost:3000`
- **AI Analyst API**: `http://localhost:8090/health`
- **Audit Verifier**: `http://localhost:8091/health`
