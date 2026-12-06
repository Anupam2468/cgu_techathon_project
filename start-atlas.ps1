<#
.SYNOPSIS
    Launches the SatyaSetu Integrity Atlas polyglot stack:
      1. Java 21 Audit Verifier        (http://localhost:8091)
      2. Python Antigravity AI Analyst (http://localhost:8090)
      3. Next.js Civic Ledger Web App  (http://localhost:3000)
#>

[CmdletBinding()]
param(
    [int]$VerifierPort = 8091,
    [int]$AnalystPort = 8090,
    [int]$WebPort = 3000
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot
$VerifierDir = Join-Path $RepoRoot "services\audit-verifier"
$AnalystDir = Join-Path $RepoRoot "services\ai-analyst"
$WebDir = Join-Path $RepoRoot "apps\web"
$DatasetDir = Join-Path $WebDir "src\data"
if (-not (Test-Path $DatasetDir)) {
    $DatasetDir = Join-Path $RepoRoot "services"
}

$Processes = @()

try {
    Write-Host "==> [1/3] Compiling and starting Java 21 Audit Verifier (:${VerifierPort})..." -ForegroundColor Cyan
    $JavaSrc = Join-Path $VerifierDir "IntegrityVerifier.java"
    $JavaClass = Join-Path $VerifierDir "IntegrityVerifier.class"
    if (-not (Test-Path $JavaClass) -or ((Get-Item $JavaSrc).LastWriteTime -gt (Get-Item $JavaClass).LastWriteTime)) {
        & javac -Xlint:all $JavaSrc
        if ($LASTEXITCODE -ne 0) {
            throw "Failed to compile IntegrityVerifier.java"
        }
    }

    & java -cp $VerifierDir IntegrityVerifier --self-test
    if ($LASTEXITCODE -ne 0) {
        throw "IntegrityVerifier --self-test failed"
    }

    $VerifierProc = Start-Process -FilePath "java" `
        -ArgumentList @("-cp", $VerifierDir, "IntegrityVerifier", "--serve", $DatasetDir, "$VerifierPort") `
        -WorkingDirectory $RepoRoot `
        -PassThru -NoNewWindow
    $Processes += $VerifierProc

    Write-Host "==> [2/3] Starting Python Antigravity AI Analyst (:${AnalystPort})..." -ForegroundColor Cyan
    $AnalystProc = Start-Process -FilePath "python" `
        -ArgumentList @("-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "$AnalystPort") `
        -WorkingDirectory $AnalystDir `
        -PassThru -NoNewWindow
    $Processes += $AnalystProc

    Write-Host "==> [3/3] Starting Next.js Integrity Atlas Web App (:${WebPort})..." -ForegroundColor Cyan
    if (-not (Test-Path (Join-Path $WebDir "package.json"))) {
        throw "apps/web/package.json not found. Run npm install in apps/web first."
    }
    $WebProc = Start-Process -FilePath "npm.cmd" `
        -ArgumentList @("run", "dev", "--", "--port", "$WebPort") `
        -WorkingDirectory $WebDir `
        -PassThru -NoNewWindow
    $Processes += $WebProc

    Write-Host ""
    Write-Host "SatyaSetu Integrity Atlas stack is starting:" -ForegroundColor Green
    Write-Host "  - Next.js Web App : http://localhost:${WebPort}"
    Write-Host "  - AI Analyst API  : http://localhost:${AnalystPort}/health"
    Write-Host "  - Audit Verifier  : http://localhost:${VerifierPort}/health"
    Write-Host "Press Ctrl+C to stop all services." -ForegroundColor Yellow

    while ($true) {
        foreach ($proc in $Processes) {
            if ($proc.HasExited) {
                throw "Service PID $($proc.Id) exited unexpectedly with code $($proc.ExitCode)."
            }
        }
        Start-Sleep -Seconds 2
    }
}
finally {
    Write-Host "`nStopping SatyaSetu Integrity Atlas services..." -ForegroundColor Yellow
    foreach ($proc in $Processes) {
        if ($proc -and -not $proc.HasExited) {
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
        }
    }
}
