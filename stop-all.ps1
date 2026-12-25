# Cleanly stops Java processes listening on the 6 microservice ports
$ports = 8080, 8081, 8082, 8083, 8084, 8761
foreach ($port in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        Write-Host "Stopping PID $($c.OwningProcess) on port $port" -ForegroundColor Yellow
        Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}
Write-Host "Done." -ForegroundColor Green
