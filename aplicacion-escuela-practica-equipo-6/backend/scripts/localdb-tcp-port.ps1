# Muestra el puerto TCP que escucha tu instancia LocalDB (si TCP esta habilitado).
# Uso: powershell -ExecutionPolicy Bypass -File scripts/localdb-tcp-port.ps1
# Requiere: sqlcmd en PATH (Herramientas de linea de comandos de SQL Server / SSMS).

$Server = $env:LOCALDB_SERVER
if (-not $Server) { $Server = '(localdb)\MSSQLLocalDB' }

Write-Host "Consultando puerto TCP en: $Server" -ForegroundColor Cyan

$sql = @"
SET NOCOUNT ON;
SELECT protocol_desc, local_tcp_port, ipv4_address, ipv6_address, state_desc
FROM sys.dm_tcp_listener_states;
"@

try {
  $out = sqlcmd -S $Server -E -Q $sql -W -h -1 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-Host $out
    Write-Host "`nSi no hay filas o falla: TCP puede estar deshabilitado para LocalDB." -ForegroundColor Yellow
    Write-Host "Opciones: habilitar TCP para la instancia, o instalar SQL Server Express y usar DB_HOST/DB_PORT/DB_USER." -ForegroundColor Yellow
    exit 1
  }
  Write-Host $out
} catch {
  Write-Host "No se encontro sqlcmd. Instala las herramientas de linea de comandos de SQL Server o usa SSMS:" -ForegroundColor Yellow
  Write-Host "  SELECT * FROM sys.dm_tcp_listener_states;" -ForegroundColor Gray
  exit 1
}
