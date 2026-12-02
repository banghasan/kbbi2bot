# Issue 020 — Log Aktivitas Permintaan KBBI

Status: Implemented

## Tujuan

Mengetahui apakah bot masih aktif digunakan dan siapa saja yang mengirim
permintaan KBBI, tanpa mencatat isi definisi hasil pencarian.

## Konfigurasi

Fitur dikendalikan oleh `.env` dan default-nya nonaktif jika variabel tidak ada
atau nilainya bukan `true`:

```env
KBBI_ACTIVITY_LOG_ENABLED=false
```

Aktifkan dengan `KBBI_ACTIVITY_LOG_ENABLED=true`, lalu jalankan `npm run deploy`.
Log memakai `KBBI_LOG_CHAT_ID` dan `KBBI_LOG_THREAD_ID` yang sama dengan error
reporting. Error reporting juga memakai identitas requester yang sama agar
error dapat ditelusuri ke pengguna dan mode request-nya.

## Format log

Satu pesan dibuat ketika pencarian valid selesai diproses, baik dari mode private
maupun guest. Informasi yang dicatat:

- Nama tampilan, username jika tersedia, dan Telegram user ID.
- Mode request dan tipe chat.
- Query yang diminta.
- Status hasil pencarian: ditemukan, tidak ditemukan, rate limit, sibuk, atau
  sumber tidak tersedia.

Nama tampilan dan username ditautkan ke profil Telegram menggunakan user ID,
sehingga dapat diklik langsung dari pesan log. Activity log dikirim setelah
proses pencarian selesai agar status hasilnya akurat.

Setiap field ditampilkan pada baris terpisah menggunakan pemisah rich message
`<br>`, dengan custom emoji yang tersedia untuk judul, pengguna, ID, dan mode.

Request yang terkena rate limit tetap dicatat agar aktivitas dan kemungkinan
flood dapat terlihat. Definisi KBBI, token, serta isi respons tidak dicatat.

## Perilaku saat gagal

Kegagalan mengirim activity log hanya dicatat ke `console.error` dan tidak
menggagalkan pencarian atau mengubah respons pengguna. Pengiriman dilakukan
secara asinkron agar keterlambatan grup log tidak membuat pengguna melihat
spinner lebih lama.
