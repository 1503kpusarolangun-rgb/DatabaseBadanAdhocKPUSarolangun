# Database Badan Adhoc KPU Kabupaten Sarolangun (Prototype)

`public/index.html` sama persis dengan file asli. `vercel.json` hanya menambah header keamanan.

## Deploy ke Vercel

**Lewat GitHub**
1. Ekstrak ZIP, unggah isinya (`public/`, `vercel.json`, `README.md`) ke repositori GitHub.
2. Di vercel.com pilih **Add New > Project**, lalu impor repositori tersebut.
3. Framework Preset: **Other**. Build Command dikosongkan. Klik **Deploy**.

**Lewat terminal** (perlu Node.js), jalankan di folder hasil ekstrak:

    npx vercel --prod

## Agar tidak ditandai berbahaya oleh Google
- Gunakan domain resmi instansi (subdomain `.go.id`), bukan hanya `*.vercel.app`.
- Jangan menambahkan form login/kata sandi tiruan atau mengumpulkan NIK sebelum ada backend dan izin resmi.
- Pertahankan keterangan "Prototype untuk review".
- Jika muncul peringatan, verifikasi domain di Google Search Console, buka **Masalah Keamanan**, lalu minta peninjauan.

## Tampil di pencarian Google
Saat ini situs disembunyikan dari pencarian (`X-Robots-Tag: noindex`). Hapus baris itu di `vercel.json` jika ingin terindeks.
