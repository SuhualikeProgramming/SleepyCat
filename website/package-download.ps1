[CmdletBinding()]
param(
    [string]$ExePath = (Join-Path $PSScriptRoot '..\..\sleepy-cat.exe'),
    [string]$OutputDir = (Join-Path $PSScriptRoot 'dist\downloads')
)

$ErrorActionPreference = 'Stop'

$source = [System.IO.Path]::GetFullPath($ExePath)
$output = [System.IO.Path]::GetFullPath($OutputDir)

if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
    throw "Formal executable not found: $source"
}

$sourceInfo = Get-Item -LiteralPath $source
if ($sourceInfo.Length -le 0) {
    throw "Formal executable is empty: $source"
}

$header = [System.IO.File]::ReadAllBytes($source) | Select-Object -First 2
if ($header.Length -lt 2 -or $header[0] -ne 0x4D -or $header[1] -ne 0x5A) {
    throw "Not a valid Windows PE executable: $source"
}

New-Item -ItemType Directory -Path $output -Force | Out-Null

$zipName = ([string][char]0x778C + [char]0x7761 + [char]0x732B + '.zip')
$exeName = ([string][char]0x778C + [char]0x7761 + [char]0x732B + '.exe')
$zipPath = Join-Path $output $zipName
$staging = Join-Path $output ('.staging-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $staging -Force | Out-Null

try {
    $stagedExe = Join-Path $staging $exeName
    Copy-Item -LiteralPath $source -Destination $stagedExe -Force

    $stagedHash = (Get-FileHash -LiteralPath $stagedExe -Algorithm SHA256).Hash.ToLowerInvariant()
    $sourceHash = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($stagedHash -ne $sourceHash) {
        throw "Staged copy hash mismatch; packaging refused."
    }

    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path -LiteralPath $zipPath) {
        Remove-Item -LiteralPath $zipPath -Force
    }
    [System.IO.Compression.ZipFile]::CreateFromDirectory(
        $staging,
        $zipPath,
        [System.IO.Compression.CompressionLevel]::Optimal,
        $false
    )

    $zipInfo = Get-Item -LiteralPath $zipPath
    $zipHash = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
    $version = $sourceInfo.VersionInfo.ProductVersion
    if ([string]::IsNullOrWhiteSpace($version)) {
        $version = $sourceInfo.VersionInfo.FileVersion
    }

    $manifest = [ordered]@{
        file      = $exeName
        version   = $version
        size      = $zipInfo.Length
        sha256    = $zipHash
        exeSha256 = $sourceHash
        builtAt   = (Get-Date).ToString('o')
    }
    $manifestPath = Join-Path $output ($zipName + '.json')
    $manifest | ConvertTo-Json | Set-Content -LiteralPath $manifestPath -Encoding UTF8
    [System.IO.File]::WriteAllText(
        (Join-Path $output ($zipName + '.sha256')),
        $zipHash + '  ' + $zipName + [Environment]::NewLine,
        (New-Object System.Text.UTF8Encoding($false))
    )

    [pscustomobject]@{
        ZipPath    = $zipPath
        ZipBytes   = $zipInfo.Length
        ZipSha256  = $zipHash
        ExeSha256  = $sourceHash
        Version    = $version
        Manifest   = $manifestPath
    }
}
finally {
    if (Test-Path -LiteralPath $staging) {
        Remove-Item -LiteralPath $staging -Recurse -Force
    }
}
