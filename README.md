# Database Badan Adhoc KPU Kabupaten Sarolangun

## Cara memasang
1. Unggah semua isi folder ke repositori GitHub **private**, lalu di vercel.com: Add New > Project > impor (Framework: Other).
2. Di proyek: **Storage** > pilih **Neon (Postgres)** > buat database dan hubungkan ke proyek. `DATABASE_URL` terisi otomatis.
3. **Settings > Environment Variables**: tambah `APP_PASSWORD` (minimal 12 karakter) dan, bila perlu, `APP_USER` (bawaan: `admin`).
4. **Storage** > buat **Blob** dengan akses **Private** dan hubungkan ke proyek (untuk dokumen SK).
5. **Deployments > Redeploy**.
6. Buka situs, masuk dengan nama pengguna dan kata sandi tersebut. Tabel dibuat otomatis.

## Catatan
- Semua pengguna memakai satu kata sandi dengan hak penuh. Gunakan yang panjang dan acak.
- Unduh cadangan CSV secara berkala.
