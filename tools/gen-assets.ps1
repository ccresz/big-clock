# Generates PNG icons for Big Clock.
# Pure PowerShell + System.Drawing: no compiled code, so it runs with Smart App Control on.
param([string]$Root = (Split-Path $PSScriptRoot -Parent))
Add-Type -AssemblyName System.Drawing
$src = Join-Path $Root 'src'

# ---- icons
function New-Rounded([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $p.CloseFigure(); return $p
}

# Brand icon: gradient tile, dark key with big time and a date line.
function Save-BrandIcon([string]$path, [int]$size) {
    $b = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($b)
    $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
    $s = [float]$size
    $p = New-Rounded 0 0 $s $s ($s * 0.22)
    $rect = New-Object System.Drawing.RectangleF 0, 0, $s, $s
    $c1 = [System.Drawing.Color]::FromArgb(64, 156, 255); $c2 = [System.Drawing.Color]::FromArgb(122, 60, 230)
    $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, $c1, $c2, 45
    $g.FillPath($br, $p)
    $t = New-Object System.Drawing.RectangleF ($s * 0.15), ($s * 0.17), ($s * 0.70), ($s * 0.66)
    $sh = New-Rounded $t.X ($t.Y + $s * 0.025) $t.Width $t.Height ($s * 0.12)
    $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(70, 0, 0, 0))), $sh)
    $tp = New-Rounded $t.X $t.Y $t.Width $t.Height ($s * 0.12)
    $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(22, 22, 28))), $tp)
    $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
    $f1 = New-Object System.Drawing.Font 'Segoe UI', ($s * 0.25), ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('9:38', $f1, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF $t.X, ($t.Y + $s * 0.06), $t.Width, ($s * 0.34)), $sf)
    $f2 = New-Object System.Drawing.Font 'Segoe UI Semibold', ($s * 0.085), ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
    $dim = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(175, 185, 205))
    $g.DrawString('TUE DEC 8', $f2, $dim, (New-Object System.Drawing.RectangleF $t.X, ($t.Y + $s * 0.40), $t.Width, ($s * 0.14)), $sf)
    $acc = New-Rounded ($t.X + $t.Width * 0.3) ($t.Y + $s * 0.565) ($t.Width * 0.4) ($s * 0.025) ($s * 0.0125)
    $g.FillPath((New-Object System.Drawing.SolidBrush $c1), $acc)
    $b.Save($path, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose()
}

# Monochrome glyphs for action list / category (white on transparent).
function Save-Glyph([string]$path, [int]$size, [string]$kind) {
    $b = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($b)
    $g.SmoothingMode = 'AntiAlias'
    $s = [float]$size; $w = [Math]::Max(1.5, $s * 0.09)
    $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), $w
    $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
    if ($kind -eq 'time') {
        $g.DrawEllipse($pen, $s * 0.1, $s * 0.1, $s * 0.8, $s * 0.8)
        $g.DrawLine($pen, $s * 0.5, $s * 0.5, $s * 0.5, $s * 0.26)
        $g.DrawLine($pen, $s * 0.5, $s * 0.5, $s * 0.68, $s * 0.6)
    } else {
        $g.DrawRectangle($pen, $s * 0.12, $s * 0.2, $s * 0.76, $s * 0.68)
        $g.DrawLine($pen, $s * 0.12, $s * 0.4, $s * 0.88, $s * 0.4)
        $g.DrawLine($pen, $s * 0.32, $s * 0.1, $s * 0.32, $s * 0.28)
        $g.DrawLine($pen, $s * 0.68, $s * 0.1, $s * 0.68, $s * 0.28)
    }
    $b.Save($path, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose()
}

$img = Join-Path $src 'imgs'
New-Item -ItemType Directory -Force $img | Out-Null
Save-BrandIcon (Join-Path $img 'plugin.png') 256
Save-BrandIcon (Join-Path $img 'plugin@2x.png') 512
Save-Glyph (Join-Path $img 'time.png') 20 'time'; Save-Glyph (Join-Path $img 'time@2x.png') 40 'time'
Save-Glyph (Join-Path $img 'date.png') 20 'date'; Save-Glyph (Join-Path $img 'date@2x.png') 40 'date'
Save-Glyph (Join-Path $img 'category.png') 28 'time'; Save-Glyph (Join-Path $img 'category@2x.png') 56 'time'
$mk = Join-Path $Root 'marketplace'
New-Item -ItemType Directory -Force $mk | Out-Null
Save-BrandIcon (Join-Path $mk 'icon-288.png') 288
'assets generated'
