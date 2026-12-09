# Renders the Marketplace images into marketplace\ using Stream Deck's Node and headless Edge.
$root = Split-Path $PSScriptRoot -Parent
$node = Get-ChildItem "$env:APPDATA\Elgato\StreamDeck\NodeJS\*\node.exe" | Sort-Object { [version]$_.Directory.Name } | Select-Object -Last 1
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$tmp = Join-Path $root 'testout\marketing'
$dst = Join-Path $root 'marketplace'
New-Item -ItemType Directory -Force $tmp, $dst | Out-Null
& $node.FullName (Join-Path $PSScriptRoot 'marketing.js') $tmp
foreach ($h in Get-ChildItem $tmp -Filter *.html) {
    $png = Join-Path $dst ($h.BaseName + '.png')
    & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1920,960 "--screenshot=$png" ("file:///" + $h.FullName.Replace('\', '/')) | Out-Null
}
Start-Sleep 2
Get-ChildItem $dst | Select-Object Name, Length
