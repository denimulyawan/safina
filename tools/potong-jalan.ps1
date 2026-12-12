# potong-jalan.ps1 — potong sprite sheet jalan (latar magenta) jadi 6 frame transparan
# 1) kenali tiap figur dari gumpalan piksel (bukan kolom), 2) buang latar magenta,
# 3) rapikan tinggi & titik kaki supaya animasi tidak goyang.
# Pakai: powershell -ExecutionPolicy Bypass -File tools\potong-jalan.ps1

param(
  [string]$Sumber = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\Browser safina",
  [string]$Tujuan = "C:\Users\dmi\Documents\Deni Mulyawan\Agent AI\safina\assets\karakter\jalan",
  [int]$TinggiTarget = 720,
  [int]$LebarKanvas = 420
)

Add-Type -AssemblyName System.Drawing

$code = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Pemotong {
    static bool Magenta(int r, int g, int b) {
        return r > 140 && b > 140 && g < 140 && (r - g) > 45 && (b - g) > 45;
    }

    public static int[] Potong(string input, string outputPrefix, int tinggiTarget, int lebarKanvas) {
        using (Bitmap src = new Bitmap(input)) {
            int w = src.Width, h = src.Height;
            BitmapData sd = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            int stride = sd.Stride;
            byte[] px = new byte[Math.Abs(stride) * h];
            Marshal.Copy(sd.Scan0, px, 0, px.Length);
            src.UnlockBits(sd);

            bool[] isi = new bool[w * h];
            for (int y = 0; y < h; y++) {
                int row = y * stride;
                for (int x = 0; x < w; x++) {
                    int i = row + x * 4;
                    isi[y * w + x] = !Magenta(px[i + 2], px[i + 1], px[i]);
                }
            }

            // ---- cari gumpalan (tiap figur satu gumpalan) ----
            int[] label = new int[w * h];
            for (int i = 0; i < label.Length; i++) label[i] = -1;
            int[] stack = new int[w * h];
            List<int[]> kotak = new List<int[]>();
            List<int> luas = new List<int>();

            for (int s = 0; s < w * h; s++) {
                if (!isi[s] || label[s] >= 0) continue;
                int id = kotak.Count;
                int sp = 0; stack[sp++] = s; label[s] = id;
                int x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
                while (sp > 0) {
                    int p = stack[--sp];
                    int x = p % w, y = p / w;
                    n++;
                    if (x < x0) x0 = x; if (x > x1) x1 = x;
                    if (y < y0) y0 = y; if (y > y1) y1 = y;
                    for (int dy = -1; dy <= 1; dy++) {
                        int ny = y + dy;
                        if (ny < 0 || ny >= h) continue;
                        for (int dx = -1; dx <= 1; dx++) {
                            int nx = x + dx;
                            if (nx < 0 || nx >= w) continue;
                            int q = ny * w + nx;
                            if (isi[q] && label[q] < 0) { label[q] = id; stack[sp++] = q; }
                        }
                    }
                }
                kotak.Add(new int[] { x0, y0, x1, y1 });
                luas.Add(n);
            }

            // ambil 6 gumpalan terbesar, urut kiri ke kanan
            List<int> urut = new List<int>();
            for (int i = 0; i < kotak.Count; i++) urut.Add(i);
            urut.Sort((a, b) => luas[b].CompareTo(luas[a]));
            if (urut.Count > 6) urut = urut.GetRange(0, 6);
            urut.Sort((a, b) => kotak[a][0].CompareTo(kotak[b][0]));

            // ---- siapkan gambar sumber yang sudah transparan ----
            using (Bitmap kunci = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
                BitmapData kd = kunci.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                int ks = kd.Stride;
                byte[] kp = new byte[Math.Abs(ks) * h];
                for (int y = 0; y < h; y++) {
                    int row = y * stride, krow = y * ks;
                    for (int x = 0; x < w; x++) {
                        int i = row + x * 4, j = krow + x * 4;
                        kp[j] = px[i]; kp[j + 1] = px[i + 1]; kp[j + 2] = px[i + 2];
                        kp[j + 3] = isi[y * w + x] ? (byte)255 : (byte)0;
                    }
                }
                // tepi lembut 1 px
                for (int y = 1; y < h - 1; y++)
                    for (int x = 1; x < w - 1; x++) {
                        int j = y * ks + x * 4;
                        if (kp[j + 3] == 0) continue;
                        if (kp[j + 3 - 4] == 0 || kp[j + 3 + 4] == 0 || kp[j + 3 - ks] == 0 || kp[j + 3 + ks] == 0)
                            kp[j + 3] = 170;
                    }
                Marshal.Copy(kp, 0, kd.Scan0, kp.Length);
                kunci.UnlockBits(kd);

                int dibuat = 0;
                foreach (int id in urut) {
                    int[] k = kotak[id];
                    int bx0 = k[0], by0 = k[1], bx1 = k[2], by1 = k[3];
                    if (bx1 - bx0 < 20 || by1 - by0 < 40) continue;

                    Rectangle potong = Rectangle.FromLTRB(bx0, by0, bx1 + 1, by1 + 1);
                    double sk = (double)tinggiTarget / potong.Height;
                    int lw = Math.Max(1, (int)Math.Round(potong.Width * sk));

                    // tengah telapak kaki
                    int kakiAtas = by1 - Math.Max(2, (by1 - by0) / 12);
                    long jx = 0; int jn = 0;
                    for (int y = kakiAtas; y <= by1; y++)
                        for (int x = bx0; x <= bx1; x++)
                            if (isi[y * w + x]) { jx += x; jn++; }
                    double kakiTengah = jn > 0 ? (double)jx / jn : (bx0 + bx1) / 2.0;
                    int dx = (int)Math.Round(lebarKanvas / 2.0 - (kakiTengah - bx0) * sk);

                    using (Bitmap frm = new Bitmap(lebarKanvas, tinggiTarget, PixelFormat.Format32bppArgb)) {
                        using (Graphics g = Graphics.FromImage(frm)) {
                            g.Clear(Color.Transparent);
                            g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                            g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
                            g.DrawImage(kunci, new Rectangle(dx, 0, lw, tinggiTarget), potong, GraphicsUnit.Pixel);
                        }

                        // buang sisa tepi setengah transparan
                        BitmapData fd = frm.LockBits(new Rectangle(0, 0, lebarKanvas, tinggiTarget), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                        int fs = fd.Stride;
                        byte[] fp = new byte[Math.Abs(fs) * tinggiTarget];
                        Marshal.Copy(fd.Scan0, fp, 0, fp.Length);
                        for (int p = 0; p < lebarKanvas * tinggiTarget; p++) {
                            int i = (p / lebarKanvas) * fs + (p % lebarKanvas) * 4;
                            if (fp[i + 3] < 200) fp[i + 3] = 0;
                        }
                        // buang serpihan kecil (sisa pose tetangga)
                        int total = lebarKanvas * tinggiTarget;
                        int[] comp = new int[total];
                        for (int i2 = 0; i2 < total; i2++) comp[i2] = -1;
                        int[] st2 = new int[total];
                        List<int> ukuran = new List<int>();
                        for (int s2 = 0; s2 < total; s2++) {
                            int yy = s2 / lebarKanvas, xx = s2 % lebarKanvas;
                            if (fp[yy * fs + xx * 4 + 3] == 0 || comp[s2] >= 0) continue;
                            int id2 = ukuran.Count, sp2 = 0, n2 = 0;
                            st2[sp2++] = s2; comp[s2] = id2;
                            while (sp2 > 0) {
                                int p2 = st2[--sp2]; n2++;
                                int py2 = p2 / lebarKanvas, px2 = p2 % lebarKanvas;
                                for (int dy2 = -1; dy2 <= 1; dy2++)
                                    for (int dx2 = -1; dx2 <= 1; dx2++) {
                                        int ny2 = py2 + dy2, nx2 = px2 + dx2;
                                        if (ny2 < 0 || ny2 >= tinggiTarget || nx2 < 0 || nx2 >= lebarKanvas) continue;
                                        int q2 = ny2 * lebarKanvas + nx2;
                                        if (comp[q2] < 0 && fp[ny2 * fs + nx2 * 4 + 3] > 0) { comp[q2] = id2; st2[sp2++] = q2; }
                                    }
                            }
                            ukuran.Add(n2);
                        }
                        int terbesar = 0;
                        for (int i3 = 1; i3 < ukuran.Count; i3++) if (ukuran[i3] > ukuran[terbesar]) terbesar = i3;
                        for (int s3 = 0; s3 < total; s3++) {
                            int yy3 = s3 / lebarKanvas, xx3 = s3 % lebarKanvas;
                            if (comp[s3] >= 0 && comp[s3] != terbesar) fp[yy3 * fs + xx3 * 4 + 3] = 0;
                        }

                        Marshal.Copy(fp, 0, fd.Scan0, fp.Length);
                        frm.UnlockBits(fd);

                        dibuat++;
                        frm.Save(outputPrefix + "-" + dibuat + ".png", ImageFormat.Png);
                    }
                }
                return new int[] { dibuat };
            }
        }
    }
}
'@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing

New-Item -ItemType Directory -Force -Path $Tujuan | Out-Null
Get-ChildItem $Tujuan -Filter *.png -ErrorAction SilentlyContinue | Remove-Item -Force

$daftar = @(
  @{ in = "karakter safina berjalan kanan pakai rok.jpeg"; out = "safina-kanan" },
  @{ in = "karakter safina berjalan kiri pakai rok.jpeg";  out = "safina-kiri" },
  @{ in = "karakter deni berjalan ke kanan.jpeg";   out = "deni-kanan" },
  @{ in = "karakter deni berjalan ke kiri.jpeg";    out = "deni-kiri" }
)

foreach ($d in $daftar) {
  $hasil = [Pemotong]::Potong("$Sumber\$($d.in)", "$Tujuan\$($d.out)", $TinggiTarget, $LebarKanvas)
  "{0,-14} -> {1} frame" -f $d.out, $hasil[0]
}
