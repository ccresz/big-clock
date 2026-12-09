# Packages Big Clock. No compiler involved: the plugin is plain JavaScript.
#   .\build.ps1            -> out\com.ccresz.big-clock.sdPlugin + dist\com.ccresz.big-clock.streamDeckPlugin
#   .\build.ps1 -Install   -> also installs it into Stream Deck and restarts Stream Deck
param([switch]$Install)
$ErrorActionPreference = 'Stop'
$uuid = 'com.ccresz.big-clock'
$root = $PSScriptRoot
$src = Join-Path $root 'src'
$out = Join-Path $root "out\$uuid.sdPlugin"
$dist = Join-Path $root 'dist'

if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force $out, $dist | Out-Null
Copy-Item -Recurse (Join-Path $src '*') $out

Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$pkg = Join-Path $dist "$uuid.streamDeckPlugin"
if (Test-Path $pkg) { Remove-Item $pkg }
$zip = [System.IO.Compression.ZipFile]::Open($pkg, 'Create')
try {
    Get-ChildItem -Recurse -File $out | ForEach-Object {
        $rel = $_.FullName.Substring($out.Length + 1).Replace('\', '/')
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, "$uuid.sdPlugin/$rel")
    }
} finally { $zip.Dispose() }
"Packaged $pkg"

if ($Install) {
    $dest = Join-Path $env:APPDATA "Elgato\StreamDeck\Plugins\$uuid.sdPlugin"
    Get-Process StreamDeck -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 2
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    Copy-Item -Recurse $out $dest
    Start-Process 'C:\Program Files\Elgato\StreamDeck\StreamDeck.exe'
    "Installed to $dest and restarted Stream Deck"
}
