# Starts all 6 Spring Boot microservices in separate PowerShell windows
$root = $PSScriptRoot
$jdk21 = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
$mvnBin = "C:\Users\pillu\tools\apache-maven-3.9.9\bin"
$mysqlBin = "C:\Program Files\MySQL\MySQL Server 8.4\bin"

if (Test-Path "$jdk21\bin") {
    $env:JAVA_HOME = $jdk21
    $env:Path = "$jdk21\bin;$mvnBin;$mysqlBin;$env:Path"
}

# Use port 8080 when free, otherwise fall back to 8085
$gwPort = 8080
if (Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue) {
    $gwPort = 8085
    Write-Host "Note: port 8080 is busy on this PC, starting API Gateway on port $gwPort instead." -ForegroundColor Yellow
}

$services = @(
    @{ Name = "discovery-server"; Port = 8761; Extra = ""; Wait = 10 },
    @{ Name = "product-service";  Port = 8081; Extra = ""; Wait = 4 },
    @{ Name = "user-service";     Port = 8082; Extra = ""; Wait = 3 },
    @{ Name = "payment-service";  Port = 8084; Extra = ""; Wait = 3 },
    @{ Name = "order-service";    Port = 8083; Extra = ""; Wait = 4 },
    @{ Name = "api-gateway";      Port = $gwPort; Extra = "-Dspring-boot.run.arguments=--server.port=$gwPort"; Wait = 2 }
)

foreach ($svc in $services) {
    $path = Join-Path $root $svc.Name
    Write-Host "Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Cyan
    $cmd = "`$env:JAVA_HOME='$jdk21'; `$env:Path='$jdk21\bin;$mvnBin;$mysqlBin;' + `$env:Path; Set-Location '$path'; mvn spring-boot:run $($svc.Extra)"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd
    Start-Sleep -Seconds $svc.Wait
}

Write-Host "`nAll 6 microservices launched!" -ForegroundColor Green
Write-Host "Eureka Dashboard : http://localhost:8761"
Write-Host "Storefront UI    : http://localhost:$gwPort"
