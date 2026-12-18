Cara deploy ke Cloudflare Pages (tanpa build):
1. Dashboard Cloudflare > Workers & Pages > Create > Pages > Upload assets.
2. Unggah isi folder ini (index.html, css, js, audio) lalu Deploy. Link publik: <nama>.pages.dev
Atau lewat terminal:  npx wrangler pages deploy . --project-name buket-3d
Uji lokal: python3 -m http.server 8000 lalu buka http://localhost:8000 (harus lewat server agar musik dapat dimuat).
Ganti lagu: timpa audio/lagu.mp3 (durasi animasi mengikuti lagu otomatis).
