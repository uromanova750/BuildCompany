# Run from repo root AFTER accepting Google Cloud Terms in the browser:
# https://console.cloud.google.com/ (same Google account as firebase login)
#
#   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass; .\scripts\firebase-bootstrap.ps1

$ErrorActionPreference = "Stop"

$ProjectId = "constructioncompany-5025f"
$DisplayName = "BuildCompany"
$WebAppName = "Kursova6 Web"

$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

function Invoke-Firebase {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Args)
  & npx -y firebase-tools@latest @Args
  return $LASTEXITCODE
}

Write-Host "==> Firebase CLI" -ForegroundColor Cyan
$null = Invoke-Firebase @("--version")
if ($LASTEXITCODE -ne 0) { throw "firebase-tools failed" }

Write-Host "==> Create project $ProjectId" -ForegroundColor Cyan
$plist = & npx -y firebase-tools@latest projects:list --json 2>$null
$parsed = $plist | ConvertFrom-Json
$already = $null
if ($parsed.result) {
  $already = @($parsed.result) | Where-Object { $_.projectId -eq $ProjectId } | Select-Object -First 1
}
if (-not $already) {
  $null = Invoke-Firebase @("projects:create", $ProjectId, "-n", $DisplayName)
  if ($LASTEXITCODE -ne 0) {
    throw "projects:create failed. If error mentions Terms of Service, open https://console.cloud.google.com/ accept terms, then run this script again."
  }
} else {
  Write-Host "Project $ProjectId already exists." -ForegroundColor Yellow
}

Write-Host "==> firebase use" -ForegroundColor Cyan
$null = Invoke-Firebase @("use", $ProjectId)
if ($LASTEXITCODE -ne 0) { throw "firebase use failed" }

Write-Host "==> Firestore database (default), region eur3" -ForegroundColor Cyan
$null = Invoke-Firebase @("firestore:databases:create", "(default)", "--location", "eur3")
if ($LASTEXITCODE -ne 0) {
  Write-Host "Firestore create skipped (probably already exists)." -ForegroundColor Yellow
}

Write-Host "==> Web app" -ForegroundColor Cyan
$appsJson = & npx -y firebase-tools@latest apps:list WEB --json 2>$null
$apps = $appsJson | ConvertFrom-Json
$hasWeb = $apps.result -and (@($apps.result).Count -gt 0)
if (-not $hasWeb) {
  $null = Invoke-Firebase @("apps:create", "WEB", $WebAppName)
  if ($LASTEXITCODE -ne 0) { throw "apps:create WEB failed" }
} else {
  Write-Host "WEB app already registered." -ForegroundColor Yellow
}

Write-Host "==> SDK config -> .env" -ForegroundColor Cyan
$sdkPath = Join-Path $RepoRoot ".firebase-sdkconfig.json"
$null = Invoke-Firebase @("apps:sdkconfig", "WEB", "-o", $sdkPath)
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $sdkPath)) {
  throw "apps:sdkconfig failed"
}

$raw = Get-Content $sdkPath -Raw
$apiKey = $null; $authDomain = $null; $projectIdCfg = $null
$storageBucket = $null; $messagingSenderId = $null; $appId = $null

try {
  $j = $raw | ConvertFrom-Json
  $apiKey = $j.apiKey
  $authDomain = $j.authDomain
  $projectIdCfg = $j.projectId
  $storageBucket = $j.storageBucket
  $messagingSenderId = $j.messagingSenderId
  $appId = $j.appId
} catch {
  $m = [regex]::Match($raw, '"apiKey"\s*:\s*"([^"]*)"')
  if ($m.Success) { $apiKey = $m.Groups[1].Value }
  $m = [regex]::Match($raw, '"authDomain"\s*:\s*"([^"]*)"')
  if ($m.Success) { $authDomain = $m.Groups[1].Value }
  $m = [regex]::Match($raw, '"projectId"\s*:\s*"([^"]*)"')
  if ($m.Success) { $projectIdCfg = $m.Groups[1].Value }
  $m = [regex]::Match($raw, '"storageBucket"\s*:\s*"([^"]*)"')
  if ($m.Success) { $storageBucket = $m.Groups[1].Value }
  $m = [regex]::Match($raw, '"messagingSenderId"\s*:\s*"([^"]*)"')
  if ($m.Success) { $messagingSenderId = $m.Groups[1].Value }
  $m = [regex]::Match($raw, '"appId"\s*:\s*"([^"]*)"')
  if ($m.Success) { $appId = $m.Groups[1].Value }
}

if (-not $apiKey) {
  throw "Could not parse SDK config. Copy fields from .firebase-sdkconfig.json into .env manually."
}

$envPath = Join-Path $RepoRoot ".env"
$lines = @(
  "VITE_FIREBASE_API_KEY=$apiKey",
  "VITE_FIREBASE_AUTH_DOMAIN=$authDomain",
  "VITE_FIREBASE_PROJECT_ID=$projectIdCfg",
  "VITE_FIREBASE_MESSAGING_SENDER_ID=$messagingSenderId",
  "VITE_FIREBASE_APP_ID=$appId"
)
if ($storageBucket) {
  $lines += "VITE_FIREBASE_STORAGE_BUCKET=$storageBucket"
}
$lines += ""
$lines | Set-Content -Encoding utf8 $envPath

Write-Host "Wrote $envPath" -ForegroundColor Green

Write-Host "==> Deploy Firestore rules" -ForegroundColor Cyan
npm run deploy:firestore
if ($LASTEXITCODE -ne 0) {
  throw "deploy firestore rules failed"
}

Write-Host ""
Write-Host "Firebase Console (if not yet):" -ForegroundColor Yellow
Write-Host "  Authentication: enable Email/Password"
Write-Host ""
