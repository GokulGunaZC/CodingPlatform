<#
.SYNOPSIS
    Runs all CodingPlatform microservices + API gateway on the HOST (Kestrel),
    each in its own PowerShell window using the "http" launch profile.

.DESCRIPTION
    Infrastructure (SQL Server, RabbitMQ, Redis) is expected to be running in
    Docker via docker-compose.yml. This script does NOT containerize the apps -
    it runs them directly on the host so they use the localhost connection
    strings in appsettings.Development.json and the sandbox uses the host Docker
    daemon (npipe).

.USAGE
    .\start-all.ps1            # ensure infra is up, then start all services
    .\start-all.ps1 -NoInfra   # skip the docker compose infra check
    .\start-all.ps1 -Stop      # stop all running service windows (by port)
#>

[CmdletBinding()]
param(
    [switch]$NoInfra,
    [switch]$Stop
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

# Service project folder -> host HTTP port (must match each launchSettings.json "http" profile)
$services = [ordered]@{
    'AdminService'         = 5280
    'AuthServices'         = 5263
    'UserService'          = 5011
    'ProblemService'       = 5169
    'ContestService'       = 5262
    'CodeExecutionService' = 5057
    'PlagiarismService'    = 5122
    'NotificationService'  = 5181
    'ApiGateWay'           = 5261
}

function Stop-Services {
    Write-Host "Stopping services on their host ports..." -ForegroundColor Yellow
    foreach ($port in $services.Values) {
        $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
                Write-Host "  stopped PID $($c.OwningProcess) on port $port" -ForegroundColor DarkGray
            } catch { }
        }
    }
    Write-Host "Done." -ForegroundColor Green
}

if ($Stop) {
    Stop-Services
    return
}

# 1. Ensure infrastructure (SQL/RabbitMQ/Redis) is running
if (-not $NoInfra) {
    Write-Host "Ensuring infrastructure containers are up (docker compose)..." -ForegroundColor Cyan
    Push-Location $root
    try {
        docker compose up -d
    } finally {
        Pop-Location
    }

    Write-Host "Waiting for SQL Server (localhost:1433) to accept connections..." -ForegroundColor Cyan
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        $test = Test-NetConnection -ComputerName 'localhost' -Port 1433 -WarningAction SilentlyContinue
        if ($test.TcpTestSucceeded) { $ready = $true; break }
        Start-Sleep -Seconds 2
    }
    if ($ready) {
        Write-Host "  SQL Server is reachable." -ForegroundColor Green
    } else {
        Write-Warning "  SQL Server did not become reachable in time; services may fail to start."
    }
}

# 2. Launch each service in its own window with the http profile
Write-Host "Launching services on the host..." -ForegroundColor Cyan
foreach ($entry in $services.GetEnumerator()) {
    $name = $entry.Key
    $port = $entry.Value
    $projDir = Join-Path $root $name

    if (-not (Test-Path $projDir)) {
        Write-Warning "  Skipping '$name' - folder not found at $projDir"
        continue
    }

    $title = "$name (:$port)"
    $cmd   = "`$host.UI.RawUI.WindowTitle = '$title'; Write-Host 'Starting $name on http://localhost:$port' -ForegroundColor Green; dotnet run --project '$projDir' --launch-profile http"

    Start-Process -FilePath 'powershell.exe' -ArgumentList @(
        '-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', $cmd
    ) | Out-Null

    Write-Host "  launched $name -> http://localhost:$port" -ForegroundColor DarkGray
    Start-Sleep -Milliseconds 800
}

Write-Host ""
Write-Host "All services launching. Gateway will be at http://localhost:5261" -ForegroundColor Green
Write-Host "Swagger (gateway): http://localhost:5261/swagger" -ForegroundColor Green
Write-Host "Run '.\start-all.ps1 -Stop' to stop them all." -ForegroundColor Yellow
