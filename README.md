# The Bean's Descent

Film animasi Art Deco 30 detik tentang perjalanan biji kopi: dari kebun saat fajar, sangrai, penggilingan, seduhan, sampai kota yang terbangun.

- **Film:** [`kopi-deco.mp4`](kopi-deco.mp4) (1920×1080, 24 fps, 30 detik)
- **Poster:** [`poster.jpg`](poster.jpg)
- **Narasi:** bahasa Inggris, dengan subtitle Indonesia yang ditanam di gambar, juga tersedia terpisah di [`subtitles_id.srt`](subtitles_id.srt)
- **Treatment dan storyboard:** [`TREATMENT.md`](TREATMENT.md), [`storyboard/storyboard.jpg`](storyboard/storyboard.jpg)
- **Kredit dan lisensi aset:** [`CREDITS`](CREDITS)

![Poster](poster.jpg)

## Isi repo

| Path | Isi |
|---|---|
| `film.js`, `index.html`, `timeline.js` | Semua gambar digambar dengan kode (Canvas2D), deterministik per waktu `t` |
| `engine/` | Mesin gambar Art Deco (lisensi MIT, lihat `engine/LICENSE`) |
| `music/score.py` | Komposisi musik orisinal (symphonic jazz, 120 bpm) |
| `mix.py` | Efek suara prosedural, narasi, dan mixing |
| `lines.json` | Teks narasi dan subtitle |
| `fonts/` | Limelight, Poiret One, Josefin Sans, Italiana (SIL OFL 1.1) |
| `build.sh` | Membangun ulang seluruh film dengan satu perintah |

## Membangun ulang

`build.sh` memakai pipeline render, TTS, dan sampler dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar). Pasang library itu dulu, lalu jalankan:

```bash
LIB=/path/ke/lemo-opuscar sh build.sh
```

Hasil sementara (`out/`, `voices/*.wav`, `music/score.wav`) tidak disimpan di repo karena dibuat ulang oleh skrip.

## Lisensi pihak ketiga

Sampel piano Salamander Grand Piano berlisensi CC BY 3.0, jadi nama pembuatnya (Alexander Holm) wajib dicantumkan saat film dipublikasikan. Rincian aset lainnya ada di `CREDITS`.
