param(
  [string]$Repository = "pragramist0001/markaz_loyihasi",
  [string]$ServerTag = "server",
  [string]$WebTag = "web",
  [string]$SiteUrl = "https://itparktermiz.duckdns.org",
  [string]$Platform = "linux/amd64"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Push-Location $RepoRoot

try {
  docker info 1>$null 2>$null
  if ($LASTEXITCODE -ne 0) {
    throw "Docker Desktop ishlamayapti. Iltimos avval Docker Desktop ni yoqing."
  }

  $ServerImage = "${Repository}:${ServerTag}"
  $WebImage = "${Repository}:${WebTag}"

  Write-Host "Building $ServerImage ($Platform)..." -ForegroundColor Cyan
  docker build --platform $Platform -f apps/server/Dockerfile -t $ServerImage .
  if ($LASTEXITCODE -ne 0) { throw "Server image build xatoligi" }

  Write-Host "Pushing $ServerImage..." -ForegroundColor Cyan
  docker push $ServerImage
  if ($LASTEXITCODE -ne 0) { throw "Server image push xatoligi (avval 'docker login' qiling)" }

  Write-Host "Building $WebImage ($Platform, NEXT_PUBLIC_SITE_URL=$SiteUrl)..." -ForegroundColor Cyan
  docker build --platform $Platform --build-arg "NEXT_PUBLIC_SITE_URL=$SiteUrl" -f apps/web/Dockerfile -t $WebImage .
  if ($LASTEXITCODE -ne 0) { throw "Web image build xatoligi" }

  Write-Host "Pushing $WebImage..." -ForegroundColor Cyan
  docker push $WebImage
  if ($LASTEXITCODE -ne 0) { throw "Web image push xatoligi (avval 'docker login' qiling)" }

  Write-Host "`nTayyor! Ikkala tag ham Docker Hub ga yuklandi:" -ForegroundColor Green
  Write-Host " - $ServerImage"
  Write-Host " - $WebImage"
} finally {
  Pop-Location
}
