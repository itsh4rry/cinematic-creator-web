# LensaAlam — Cinematic Dark Editorial Creator Web

Website kreator konten & dokumenter satwa liar bergaya **Cinematic Dark Editorial**, dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript** (tanpa framework, ringan, dan siap deploy).

## Fitur Utama
- **Hero Sinematik Depth-Layering:** Karusel dua dunia (*Dunia Laut* & *Satwa Darat*) dengan objek satwa transparan di depan tipografi raksasa.
- **WebGL Living Critters:** Animasi *real-time* shader untuk sirip penyu + *underwater caustics* serta pernapasan, kedipan mata, dan gerak ekor harimau.
- **Hero Wildlife Field-Note Hotspots:** Pin interaktif berisi nama ilmiah, statistik, dan fakta menarik satwa.
- **Ambient Nature Soundscape:** Sintesis audio suasana laut dalam & rimba tropis berbasis **Web Audio API** (tanpa file audio eksternal).
- **Living Nature Canvas:** Latar prosedural Canvas 2D (kawanan ikan, gelembung, sinar air, daun jatuh, dan kunang-kunang).
- **Koleksi Video & 3D Living Cards:** Tampilan rak horizontal ala streaming, pencarian, filter dunia/format/bulan, efek miring 3D + kilau saat hover, dan modal pratinjau.
- **Interactive Ecosystem Depth Strata:** Pengukur kedalaman vertikal (`+40 m` hingga `−4.000 m`) yang bergerak mengikuti scroll.

## Kustomisasi
Edit seluruh identitas merek, tautan media sosial, WhatsApp, email, jadwal tayang, dan daftar video melalui satu file: [`config.js`](./config.js).

## Menjalankan Secara Lokal
```bash
python3 -m http.server 8000
```
Lalu buka `http://localhost:8000` di browser.
