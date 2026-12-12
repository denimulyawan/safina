Add-Type -AssemblyName System.Drawing

$src = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\Browser safina\pelabuhan sore.jpeg"
$out = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\safina\assets\latar\07-pelabuhan-sore.jpg"

$b = [System.Drawing.Bitmap]::new($src)
$skala = [Math]::Min(1.0, 1920.0 / $b.Width)
$w = [int]($b.Width * $skala)
$h = [int]($b.Height * $skala)

$n = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($n)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($b, 0, 0, $w, $h)

$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$p = New-Object System.Drawing.Imaging.EncoderParameters 1
$p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]85)

$n.Save($out, $enc, $p)

$g.Dispose(); $b.Dispose(); $n.Dispose()

$f = Get-Item $out
"tersimpan {0} KB" -f [math]::Round($f.Length / 1KB)
