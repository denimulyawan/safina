# prepare-assets.ps1 — siapkan aset game dari folder "Browser safina"
# 1) latar: resize ke 1920 lebar, JPEG kualitas 85
# 2) karakter: resize, lalu buang latar kotak-kotak abu-abu -> PNG transparan

param(
  [string]$Src = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\Browser safina",
  [string]$Dst = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\safina\assets"
)

Add-Type -AssemblyName System.Drawing

$code = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Aset {
    static Bitmap Resize(Bitmap src, int maxW, int maxH) {
        double r = Math.Min((double)maxW / src.Width, (double)maxH / src.Height);
        int w = Math.Max(1, (int)Math.Round(src.Width * r));
        int h = Math.Max(1, (int)Math.Round(src.Height * r));
        Bitmap dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(dst)) {
            g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
            g.DrawImage(src, 0, 0, w, h);
        }
        return dst;
    }

    static byte[] GetBytes(Bitmap b, out int stride) {
        Rectangle rect = new Rectangle(0, 0, b.Width, b.Height);
        BitmapData data = b.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        stride = data.Stride;
        byte[] buf = new byte[Math.Abs(data.Stride) * b.Height];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);
        b.UnlockBits(data);
        return buf;
    }

    // buang latar: sapu dari pinggir gambar melewati piksel abu-abu (flood fill).
    // Abu-abu di DALAM tubuh karakter tidak tersentuh karena tidak terhubung ke pinggir.
    static void Mask(ref byte[] px, int w, int h, int stride) {
        bool[] candidate = new bool[w * h];
        for (int y = 0; y < h; y++) {
            int row = y * stride;
            for (int x = 0; x < w; x++) {
                int i = row + x * 4;
                int b = px[i], g = px[i + 1], r = px[i + 2];
                int max = Math.Max(r, Math.Max(g, b));
                int min = Math.Min(r, Math.Min(g, b));
                int lum = (r * 30 + g * 59 + b * 11) / 100;
                // latar checker: benar-benar netral (R=G=B). Jaket navy Deni sedikit biru
                // (B - R >= 9) dan rambutnya sangat gelap, jadi keduanya aman.
                candidate[y * w + x] = (max - min <= 6) && (b - r <= 5) && (lum >= 25) && (lum <= 235);
            }
        }
        bool[] latar = new bool[w * h];
        int[] stack = new int[w * h];
        int sp = 0;
        for (int x = 0; x < w; x++) {
            if (candidate[x]) { stack[sp++] = x; latar[x] = true; }
            int b = (h - 1) * w + x;
            if (candidate[b] && !latar[b]) { stack[sp++] = b; latar[b] = true; }
        }
        for (int y = 0; y < h; y++) {
            int l = y * w, rr = y * w + w - 1;
            if (candidate[l] && !latar[l]) { stack[sp++] = l; latar[l] = true; }
            if (candidate[rr] && !latar[rr]) { stack[sp++] = rr; latar[rr] = true; }
        }
        while (sp > 0) {
            int p = stack[--sp];
            int x = p % w, y = p / w;
            int[] nb = { x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1 };
            for (int k = 0; k < 4; k++) {
                int q = nb[k];
                if (q >= 0 && candidate[q] && !latar[q]) { latar[q] = true; stack[sp++] = q; }
            }
        }
        for (int p = 0; p < w * h; p++) {
            int y = p / w, x = p % w;
            px[y * stride + x * 4 + 3] = latar[p] ? (byte)0 : (byte)255;
        }
        // buang serpihan: sisakan komponen besar saja (>= 5% komponen terbesar)
        int[] comp = new int[w * h];
        for (int i = 0; i < comp.Length; i++) comp[i] = -1;
        int compId = 0, biggest = 0;
        int[] sizes = new int[256];
        for (int start = 0; start < w * h; start++) {
            if (latar[start] || comp[start] >= 0) continue;
            int count = 0;
            sp = 0; stack[sp++] = start; comp[start] = compId;
            while (sp > 0) {
                int p = stack[--sp]; count++;
                int x = p % w, y = p / w;
                int[] nb = { x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1 };
                for (int k = 0; k < 4; k++) {
                    int q = nb[k];
                    if (q >= 0 && !latar[q] && comp[q] < 0) { comp[q] = compId; stack[sp++] = q; }
                }
            }
            if (compId < sizes.Length) sizes[compId] = count;
            if (count > biggest) biggest = count;
            compId++;
        }
        for (int p = 0; p < w * h; p++) {
            int y = p / w, x = p % w;
            int id = comp[p];
            if (id >= 0 && (id >= sizes.Length || sizes[id] < biggest / 20))
                px[y * stride + x * 4 + 3] = 0;
        }
        // rapikan tepi: opaque yang bersebelahan dengan transparan -> separuh
        for (int y = 1; y < h - 1; y++) {
            for (int x = 1; x < w - 1; x++) {
                int i = y * stride + x * 4;
                if (px[i + 3] == 0) continue;
                if (px[i + 3 - 4] == 0 || px[i + 3 + 4] == 0 || px[i + 3 - stride] == 0 || px[i + 3 + stride] == 0)
                    px[i + 3] = 120;
            }
        }
    }

    // potong ruang kosong di sekitar karakter
    static Rectangle Bounds(byte[] px, int w, int h, int stride) {
        int minX = w, minY = h, maxX = 0, maxY = 0;
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
                if (px[y * stride + x * 4 + 3] > 0) {
                    if (x < minX) minX = x; if (x > maxX) maxX = x;
                    if (y < minY) minY = y; if (y > maxY) maxY = y;
                }
        if (maxX < minX) return new Rectangle(0, 0, w, h);
        return Rectangle.FromLTRB(minX, minY, maxX + 1, maxY + 1);
    }

    public static void Karakter(string input, string output, int maxH) {
        using (Bitmap src = new Bitmap(input)) {
            using (Bitmap small = Resize(src, 4000, maxH)) {
                int stride;
                byte[] px = GetBytes(small, out stride);
                Mask(ref px, small.Width, small.Height, stride);
                Rectangle rect = new Rectangle(0, 0, small.Width, small.Height);
                BitmapData d = small.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                Marshal.Copy(px, 0, d.Scan0, px.Length);
                small.UnlockBits(d);
                Rectangle b = Bounds(px, small.Width, small.Height, stride);
                using (Bitmap crop = small.Clone(b, PixelFormat.Format32bppArgb)) {
                    crop.Save(output, ImageFormat.Png);
                }
            }
        }
    }

    public static void Latar(string input, string output, int maxW, long quality) {
        using (Bitmap src = new Bitmap(input)) {
            using (Bitmap small = Resize(src, maxW, 4000)) {
                ImageCodecInfo enc = null;
                foreach (ImageCodecInfo c in ImageCodecInfo.GetImageEncoders())
                    if (c.FormatID == ImageFormat.Jpeg.Guid) enc = c;
                EncoderParameters ep = new EncoderParameters(1);
                ep.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, quality);
                small.Save(output, enc, ep);
            }
        }
    }
}
'@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing

$latar = @(
  @{ in = "pemukiman jakarta.jpeg";       out = "01-pemukiman.jpg" },
  @{ in = "Stasiun jakarta kota.jpeg";    out = "02-jakarta-kota.jpg" },
  @{ in = "stasiun tanjung priok.jpeg";   out = "03-tanjung-priok.jpg" },
  @{ in = "pelabuhan siang.jpeg";         out = "04-pelabuhan.jpg" },
  @{ in = "curug.jpeg";                   out = "05-curug.jpg" },
  @{ in = "jakarta malam.jpeg";           out = "06-malam.jpg" }
)

$karakter = @(
  @{ in = "karakter safina menghadap kanan.jpeg"; out = "safina-kanan.png" },
  @{ in = "karakter deni menghadap kiri.jpeg";    out = "deni-kiri.png" }
)

New-Item -ItemType Directory -Force -Path "$Dst\latar", "$Dst\karakter" | Out-Null

foreach ($l in $latar) {
  [Aset]::Latar("$Src\$($l.in)", "$Dst\latar\$($l.out)", 1920, 85)
  $f = Get-Item "$Dst\latar\$($l.out)"
  "latar  {0,-24} {1,6} KB" -f $l.out, [math]::Round($f.Length/1KB)
}

foreach ($k in $karakter) {
  [Aset]::Karakter("$Src\$($k.in)", "$Dst\karakter\$($k.out)", 900)
  $f = Get-Item "$Dst\karakter\$($k.out)"
  "karakter {0,-20} {1,6} KB" -f $k.out, [math]::Round($f.Length/1KB)
}
