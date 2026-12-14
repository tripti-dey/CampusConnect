$ErrorActionPreference = "Stop"

$projectRoot = Split-Path $PSScriptRoot -Parent
$backupRoot = "D:\CampusConnect-Backups"

# Locate MySQL backup utility
$dumpTool = Get-Command mysqldump.exe -ErrorAction SilentlyContinue

if ($dumpTool) {
    $dumpPath = $dumpTool.Source
} else {
    $dumpTool = Get-ChildItem "C:\Program Files\MySQL" `
        -Recurse `
        -Filter mysqldump.exe `
        -ErrorAction SilentlyContinue |
        Select-Object -First 1

    if (!$dumpTool) {
        throw "mysqldump.exe not found"
    }

    $dumpPath = $dumpTool.FullName
}

# Create timestamped backup folder
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupFolder = Join-Path $backupRoot $timestamp

New-Item -ItemType Directory `
    -Path $backupFolder | Out-Null

Write-Host "Starting CampusConnect backup" -ForegroundColor Cyan

# Backup both databases
$databases = @(
    "campusconnect",
    "campusconnect_test"
)

foreach ($database in $databases) {

    $outputFile = Join-Path $backupFolder "$database.sql"

    Write-Host "Backing up $database"

    & $dumpPath `
        -u root `
        -p `
        --single-transaction `
        --quick `
        --no-tablespaces `
        --set-gtid-purged=OFF `
        --result-file="$outputFile" `
        $database

    if ($LASTEXITCODE -ne 0) {
        throw "Backup failed for $database"
    }

    if ((Get-Item $outputFile).Length -eq 0) {
        throw "Empty backup file: $database"
    }

    Write-Host "$database backup successful" -ForegroundColor Green
}

# Backup uploaded resumes
$sourceStorage = Join-Path $projectRoot "backend\storage"
$backupStorage = Join-Path $backupFolder "storage"

if (Test-Path $sourceStorage) {

    New-Item -ItemType Directory `
        -Path $backupStorage -Force | Out-Null

    Get-ChildItem $sourceStorage -Force |
        Copy-Item `
            -Destination $backupStorage `
            -Recurse `
            -Force

    $sourceCount = @(
        Get-ChildItem $sourceStorage -Recurse -File
    ).Count

    $backupCount = @(
        Get-ChildItem $backupStorage -Recurse -File
    ).Count

    if ($sourceCount -ne $backupCount) {
        throw "Storage backup count mismatch"
    }

    Write-Host "Storage backup successful" -ForegroundColor Green
}

Write-Host ""
Write-Host "BACKUP COMPLETED SUCCESSFULLY" -ForegroundColor Green
Write-Host "Location: $backupFolder"

Get-ChildItem $backupFolder
