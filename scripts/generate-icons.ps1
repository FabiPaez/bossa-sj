Add-Type -AssemblyName System.Drawing
$directory = Join-Path $PSScriptRoot "../public/icons"
New-Item -ItemType Directory -Force -Path $directory | Out-Null
foreach ($entry in @(@("icon-192.png",192), @("icon-512.png",512), @("maskable-512.png",512), @("apple-touch-icon.png",180))) {
    $size = [int]$entry[1]
    $bitmap = [System.Drawing.Bitmap]::new($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $graphics.Clear([System.Drawing.Color]::FromArgb(8,8,8))
    $font = [System.Drawing.Font]::new("Georgia", [single]($size * 0.57), [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $format = [System.Drawing.StringFormat]::new()
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = [System.Drawing.RectangleF]::new(0, [single](-$size * 0.035), $size, $size)
    $graphics.DrawString("B", $font, [System.Drawing.Brushes]::White, $rect, $format)
    $bitmap.Save((Join-Path $directory $entry[0]), [System.Drawing.Imaging.ImageFormat]::Png)
    $format.Dispose()
    $font.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()
}
