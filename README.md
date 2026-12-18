# InfoHariIni

Dashboard informasi harian pribadi untuk **Jakarta**: berita terkini, cuaca, kualitas udara, kepadatan lalu lintas, dan gempa terbaru — dalam satu layar bertema gelap.

Dibangun dengan Next.js 16 (App Router), React 19, Tailwind CSS 4, Recharts, Leaflet, dan libSQL/SQLite.

- Repository: <https://github.com/BeyondTgrave/infohariini> (public)
- Docker: host port **8088** → container 3000 (dibedakan dari aplikasi surat keluar yang memakai 8501).

## Fitur

- **Beranda** — hero carousel 5 berita utama, berita terbaru, kartu cuaca + AQI, kartu indeks lalu lintas dengan mini-map, info gempa BMKG, grid kategori, 4 berita pilihan, dan **Topik Hangat**.
- **`/cuaca`** — kondisi saat ini, prakiraan per jam (24 jam), prakiraan 7 hari, prakiraan resmi BMKG per 3 jam, peringatan cuaca, kualitas udara (US AQI), serta **grafik cuaca harian bulan berjalan** (suhu min/max & curah hujan).
- **`/lalu-lintas`** — indeks kepadatan 0–100 dari 8 ruas jalan utama Jakarta, gauge, perbandingan dengan baseline jam yang sama (setelah data live terkumpul), grafik tren 24 jam, peta interaktif, tabel rincian ruas, dan daftar insiden TomTom.
- **`/berita`** & **`/kategori/[slug]`** — daftar berita hari ini dengan filter kategori; halaman kategori otomatis memakai berita 7 hari terakhir bila berita hari ini masih sedikit.
- **`/cari`** — pencarian judul & ringkasan dari arsip berita 30 hari terakhir.
- **Topik Hangat** — ranking topik dari frekuensi kemunculan di judul berita hari ini (bukan jumlah pembaca).
- Auto-refresh data di beranda setiap 5 menit saat tab terbuka; setiap kartu menampilkan sumber dan waktu pembaruan.

## Menjalankan secara lokal

Prasyarat: Node.js 20.9+ (diuji di Node 24) dan npm.

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>. Untuk menjalankan sebagai container (mis. di Main PC) di port **8088**, lihat bagian [Docker](#docker-deploy-ke-main-pc).

Tanpa konfigurasi apa pun, aplikasi sudah berjalan:

- Database SQLite lokal dibuat otomatis di `data/infohariini.db` (folder ini di-ignore git).
- Berita, cuaca, AQI, BMKG, dan gempa langsung mengambil data asli.
- **Lalu lintas berjalan dalam mode simulasi** (lihat bagian berikutnya) karena membutuhkan API key TomTom.

### Mengaktifkan data lalu lintas live (gratis)

1. Daftar di <https://developer.tomtom.com/> (tanpa kartu kredit) dan buat API key.
2. Salin `.env.example` menjadi `.env.local`, lalu isi `TOMTOM_API_KEY=...`.
3. Restart `npm run dev`. Halaman lalu lintas otomatis memakai TomTom Flow Segment Data + Incident Details; label "Simulasi" hilang dan snapshot mulai disimpan untuk baseline.

Selama `TOMTOM_API_KEY` kosong, seluruh tampilan lalu lintas tetap berfungsi dengan data simulasi yang **selalu diberi label "Simulasi"/"Mode simulasi"** — bukan kondisi jalan sebenarnya. Snapshot simulasi tidak disimpan.

## Variabel lingkungan

| Variabel | Wajib? | Keterangan |
| --- | --- | --- |
| `TOMTOM_API_KEY` | Opsional (disarankan) | Tanpa ini lalu lintas = mode simulasi. Kuota gratis: 20.000 flow + 2.500 insiden/bulan. |
| `TURSO_DATABASE_URL` | Wajib untuk deploy serverless | URL database libSQL/Turso. Lokal tidak perlu (pakai SQLite). |
| `TURSO_AUTH_TOKEN` | Wajib jika memakai Turso | Token akses database Turso. |
| `LOCAL_DB_FILE` | Opsional | Nama file SQLite di folder `data/` (default `infohariini.db`). |
| `CRON_SECRET` | Wajib di produksi | Melindungi `GET /api/cron`. Di development tanpa secret, endpoint terbuka. |
| `NEXT_PUBLIC_SITE_URL` | Opsional | URL publik untuk metadata Open Graph. |
| `APP_PORT` | Opsional (Docker) | Port host untuk `docker-compose.yml` (default `8088`). Container tetap di 3000. |
| `ENABLE_INTERNAL_CRON` | Opsional (Docker) | `1` = scheduler internal refresh data tiap N menit (sudah diset di `docker-compose.yml`). |
| `CRON_INTERVAL_MINUTES` | Opsional | Interval scheduler internal dalam menit (default `30`, minimal `5`). |

## Sumber data & atribusi

| Data | Sumber | Catatan |
| --- | --- | --- |
| Cuaca saat ini, per jam, 7 hari, riwayat bulan berjalan | [Open-Meteo](https://open-meteo.com/) | Gratis untuk penggunaan non-komersial; tanpa API key. |
| Kualitas udara (US AQI) | [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) | PM2.5, PM10, US AQI, EU AQI. |
| Prakiraan resmi per 3 jam | [BMKG](https://data.bmkg.go.id/prakiraan-cuaca/) | Wajib atribusi BMKG; kode wilayah `31.71.01.1001` (Gambir, Jakarta Pusat). |
| Gempa terbaru | [BMKG](https://data.bmkg.go.id/gempabumi/) | `autogempa.json`. |
| Kepadatan & insiden lalu lintas | [TomTom Traffic API](https://developer.tomtom.com/traffic-api/documentation) | Flow Segment Data + Incident Details v5. Wajib atribusi TomTom saat live. |
| Berita | RSS CNN Indonesia, Liputan6, Antara, CNBC Indonesia (Market), + Google News RSS (Jakarta 24 jam) | 14 feed; lihat `src/lib/news.ts`. |
| Peta dasar | [OpenStreetMap](https://www.openstreetmap.org/copyright) | Tile standar dengan filter gelap CSS. |

**Atribusi & hak cipta:** judul, gambar, dan isi berita adalah milik media masing-masing. Aplikasi hanya menampilkan judul, ringkasan pendek, dan tautan ke situs sumber; tidak menyalin artikel penuh dan tidak menampilkan angka "dibaca" palsu. Berita Jakarta dari Google News tidak menyertakan gambar sehingga memakai fallback visual berwarna.

## Cara kerja indeks lalu lintas

- **Titik sampel (8 ruas):** Jl. M.H. Thamrin, Jl. Jend. Sudirman, Jl. Gatot Subroto, Jl. TB Simatupang, Jl. Letjen S. Parman, Jl. Daan Mogot, Jl. Yos Sudarso, Jl. Raya Bekasi. Koordinat diambil dari geometri jalan OpenStreetMap.
- **Rumus per ruas:** `1 − currentSpeed ÷ freeFlowSpeed`, di-clamp 0..1, lalu dikali 100.
- **Indeks kota:** rata-rata indeks seluruh ruas yang berhasil diambil.
- **Label:** Lancar (0–20), Ramai Lancar (21–40), Padat (41–60), Macet (61–100).
- **Baseline:** membandingkan indeks saat ini dengan rata-rata slot 30 menit yang sama pada 28 hari terakhir (hanya data live yang disimpan di tabel `traffic_snapshots`).
- **Insiden:** TomTom Incident Details untuk bounding box Jakarta.
- **Keterbatasan:** ini estimasi dari 8 ruas utama, bukan kondisi seluruh jalan Jakarta. Ambang status bersifat heuristik dan dapat dikalibrasi.

**Kuota TomTom:** 8 titik × 48 kali/hari = 384 request/hari ≈ 11.520/bulan (dari 20.000 gratis). Panggilan insiden di-cache 30 menit ≈ 1.440/bulan (dari 2.500 gratis). Jika dashboard sering dibuka, cache 15 menit untuk flow tetap membatasi pemakaian.

## Topik Hangat

Dihitung di `src/lib/news.ts` (`computeTrendingTopics`):

1. Ambil judul berita hari ini (setelah deduplikasi judul lintas sumber).
2. Buang kata umum (stopword Indonesia/Inggris) dan kata generik.
3. Hitung frekuensi unigram & bigram per artikel dan per sumber.
4. Pilih 5 topik teratas tanpa tumpang tindih kata; tampilkan jumlah artikel & jumlah sumber.
5. Klik topik → `/cari?q=<topik>`.

## Cache, penjadwalan, dan `/api/cron`

- Cache disimpan di tabel `cache_entries` (TTL): cuaca 15 menit, AQI 30 menit, BMKG 60 menit, gempa 15 menit, lalu lintas live 15 menit (insiden 30 menit), refresh berita 10 menit.
- Saat halaman dibuka, data yang kedaluwarsa otomatis di-refresh (lazy refresh). Jika sumber gagal, data stale terakhir dipakai dan UI memberi tanda "data mungkin tidak terbaru".
- `GET /api/cron` memaksa refresh semua sumber sekaligus: berguna untuk scheduler eksternal agar baseline lalu lintas dan arsip berita tetap terisi walau dashboard tidak dibuka.
  - Autentikasi: `Authorization: Bearer <CRON_SECRET>`, header `x-cron-secret`, atau `?secret=<CRON_SECRET>`.
  - Di produksi, tanpa `CRON_SECRET` endpoint mengembalikan `401`.
  - Contoh: `curl -H "Authorization: Bearer $CRON_SECRET" https://domain-anda.vercel.app/api/cron`
- **Scheduler di Docker:** `docker-compose.yml` mengaktifkan `ENABLE_INTERNAL_CRON=1` sehingga container me-refresh semua data tiap 30 menit secara internal (lihat log `[cron:internal]`) tanpa perlu cron-job.org / GitHub Actions.
- **Scheduler eksternal (opsional):** cron-job.org (tiap 30 menit), atau workflow GitHub Actions `.github/workflows/cron.yml` (set secrets `INFOHARIINI_APP_URL` dan `CRON_SECRET`). Cron Vercel Hobby dibatasi sekali sehari sehingga tidak cukup untuk sampling 30 menit.

## Docker (deploy ke Main PC)

Port host default **8088** (container mendengarkan di 3000). Aplikasi surat keluar memakai 8501, jadi tidak bentrok.

```bash
git clone https://github.com/BeyondTgrave/infohariini.git
cd infohariini

# Siapkan konfigurasi (opsional tapi disarankan)
cp .env.example .env
# edit .env:
#   TOMTOM_API_KEY=...              → mengaktifkan lalu lintas live (tanpa ini = mode simulasi)
#   CRON_SECRET=...                 → melindungi /api/cron
#   APP_PORT=8088                   → port host (opsional)
#   NEXT_PUBLIC_SITE_URL=http://IP-MAIN-PC:8088

# Build image + jalankan di background
docker compose up -d --build

# Cek status & log
docker compose ps
docker compose logs -f app
```

Buka `http://localhost:8088` (di PC itu) atau `http://<IP-Main-PC>:8088` dari perangkat lain di jaringan yang sama. Jika dari perangkat lain tidak bisa dibuka, buka firewall host untuk TCP 8088 (mis. `sudo ufw allow 8088/tcp` di Linux).

- **Data persisten** (SQLite: arsip berita, cache, snapshot lalu lintas) tersimpan di Docker named volume `infohariini-data` → `/app/data`. Data tidak hilang saat `docker compose up -d --build` ulang. Hapus dengan `docker compose down -v` (berhati-hati: menghapus data).
- **Scheduler internal** aktif otomatis (`ENABLE_INTERNAL_CRON=1`): log `[cron:internal] scheduler aktif` muncul ±6 detik setelah start dan refresh berjalan tiap 30 menit.
- **Update versi:** `git pull && docker compose up -d --build`.
- **Ganti port host:** ubah `APP_PORT` di `.env` lalu `docker compose up -d`.
- **Cek kesehatan:** `curl http://localhost:8088/api/health`.
- **Tanpa Docker Compose:** `docker build -t infohariini .` lalu `docker run -d --name infohariini -p 8088:3000 -v infohariini-data:/app/data --env-file .env infohariini`. (Scheduler internal hanya otomatis aktif lewat compose; tambahkan `-e ENABLE_INTERNAL_CRON=1` bila perlu.)
- Image memakai Next.js `output: "standalone"` (Node 24 Alpine), berjalan sebagai user non-root `nextjs`, dan memiliki `HEALTHCHECK` ke `/api/health`.

### Troubleshooting port di Windows

Jika `docker compose up` gagal dengan pesan seperti:

```text
ports are not available: exposing port TCP 0.0.0.0:3001 ... bind: An attempt was made to access a socket in a way forbidden by its access permissions
```

itu bukan bug aplikasi: port host tersebut sedang berada di rentang yang dipesan Windows/Hyper-V/WinNAT (sering terjadi setelah restart/update Windows). Cek rentang yang dipesan:

```powershell
netsh interface ipv4 show excludedportrange protocol=tcp
```

Pilih `APP_PORT` di luar rentang tersebut dan pastikan tidak dipakai aplikasi lain, misalnya `18080`:

```powershell
# ubah baris APP_PORT di .env, mis. menjadi 18080
notepad .env
docker compose up -d
```

Default repo sekarang memakai host port **8088** (di luar rentang umum 2989–3788 dan berbeda dari aplikasi surat 8501). Jika 8088 juga terblokir di komputer lain, ganti `APP_PORT` dan sesuaikan `NEXT_PUBLIC_SITE_URL`. Alternatif cepat (butuh PowerShell admin): `net stop winnat && net start winnat`, tetapi memilih port lain lebih permanen.

## Alternatif: deploy ke Vercel + Turso

SQLite lokal tidak persisten di filesystem serverless. Untuk produksi:

1. Buat database gratis di [Turso](https://turso.tech):
   ```bash
   turso db create infohariini
   turso db show infohariini --url        # → TURSO_DATABASE_URL
   turso db tokens create infohariini     # → TURSO_AUTH_TOKEN
   ```
2. Push repo ke GitHub lalu import ke Vercel (framework Next.js, tanpa konfigurasi tambahan).
3. Isi Environment Variables di Vercel: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `TOMTOM_API_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`.
4. Deploy. Tabel database dibuat otomatis saat pertama kali diakses.
5. Pasang scheduler eksternal (cron-job.org / GitHub Actions) yang memanggil `/api/cron` tiap 30 menit dengan secret di atas. Workflow `.github/workflows/cron.yml` sudah disiapkan; isi secrets `INFOHARIINI_APP_URL` dan `CRON_SECRET` di repo GitHub bila memakai jalur ini.
6. Buka halaman sekali setelah deploy agar data awal terisi.

Tanpa Turso, halaman cuaca/lalu lintas masih bisa tampil (cache DB gagal ditulis tetapi fetch tetap jalan), namun arsip berita, pencarian, topik hangat, dan baseline lalu lintas tidak akan berfungsi.

## Struktur proyek

```
src/
  app/
    page.tsx                 # Beranda
    cuaca/page.tsx           # Detail cuaca + grafik bulan berjalan
    lalu-lintas/page.tsx     # Detail indeks, peta, ruas, insiden
    berita/page.tsx          # Semua berita hari ini + filter
    kategori/[slug]/page.tsx # Berita per kategori
    cari/page.tsx            # Pencarian arsip berita
    api/cron/route.ts        # Endpoint refresh terjadwal (butuh CRON_SECRET di produksi)
    api/health/route.ts      # Healthcheck Docker
    layout.tsx, globals.css, icon.svg, error.tsx, not-found.tsx
  instrumentation.ts         # Scheduler internal opsional (ENABLE_INTERNAL_CRON=1)
  components/
    site-header.tsx, nav-bar.tsx, search-box.tsx, header-clock.tsx, alert-bell.tsx
    hero-carousel.tsx, latest-news.tsx, weather-card.tsx, traffic-card.tsx, traffic-map.tsx
    category-grid.tsx, news-card.tsx, featured-news.tsx, trending-topics.tsx, info-strip.tsx
    charts/weather-monthly-chart.tsx, charts/traffic-day-chart.tsx, gauge.tsx
    home-sections.tsx, category-chips.tsx, news-visual.tsx, safe-image.tsx, skeletons.tsx
  lib/
    db.ts          # libSQL client + skema (cache_entries, news_items, traffic_snapshots)
    cache.ts       # cache-aside + dedupe in-flight + fallback stale
    weather.ts     # Open-Meteo forecast/AQI, BMKG, peringatan cuaca
    traffic.ts     # TomTom flow/insiden, indeks, baseline, demo generator
    traffic-shared.ts # tipe & konstanta status yang aman untuk client
    news.ts        # feed RSS, parser, dedupe, query, pemilihan berita, topik hangat
    quakes.ts      # gempa BMKG
    cron.ts        # logika refresh semua sumber (dipakai /api/cron & scheduler internal)
    constants.ts, time.ts, http.ts, utils.ts  # konfigurasi, waktu WIB, fetch, util
Dockerfile, docker-compose.yml, .dockerignore
.github/workflows/cron.yml  # scheduler eksternal opsional (GitHub Actions)
```

## Perintah

```bash
npm run dev      # development (Turbopack)
npm run build    # build produksi
npm run start    # jalankan hasil build
npm run lint     # ESLint
npx tsc --noEmit # cek tipe
```

## Catatan & batasan

- Dasbor ini dirancang untuk **satu pengguna** tanpa login; metadata `robots` diset `noindex`.
- Open-Meteo gratis untuk penggunaan **non-komersial**. Jika nanti dipasang iklan atau dipakai komersial, cek lisensi/berlangganan.
- Feed RSS pihak ketiga dapat berubah, lambat, atau memblokir permintaan; setiap feed gagal dilewati dan dicatat di log server. Daftar feed mudah diubah di `FEEDS` (`src/lib/news.ts`).
- Beberapa item feed ekonomi/nasional bisa kurang pas kategorinya karena ditentukan oleh feed sumber, bukan klasifikasi AI.
- Gambar berita dimuat langsung dari CDN media (`referrerPolicy="no-referrer"`) dengan fallback gradasi + ikon kategori bila gagal.
- Tile OpenStreetMap dibatasi untuk pemakaian wajar; untuk trafik tinggi gunakan penyedia tile berbayar/berlisensi.
- Untuk memperbarui daftar koridor atau lokasi default, ubah `LOCATION` di `src/lib/constants.ts` dan `TRAFFIC_SEGMENTS` di `src/lib/traffic.ts`.
