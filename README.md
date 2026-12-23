# BNCC Internal Event Feedback System

Repo: `rw-rnd-38-kelompok-2`

Aplikasi web untuk mengumpulkan dan mengelola feedback peserta acara internal BNCC (workshop, seminar, kelas), agar tim acara tahu apa yang sudah baik dan apa yang perlu ditingkatkan.

## Anggota & Pembagian Tugas (Kelompok 2)

| Nama | Role | Tugas |
|---|---|---|
| Arthur Joshua Putra Utama | Frontend Developer | Form feedback, style, dan responsive |
| Christian Jason Murwanto | Backend Developer | Express, REST API, validasi, dan penyimpanan JSON |
| Fifian Teja Irawan | Frontend Developer | Admin panel, testing, data dummy, dan dokumentasi |

## Cara Run Lokal

```bash
npm i
npm run dev
```

Bisa juga dengan `node server.js` (tanpa restart otomatis saat kode berubah).

- Form feedback: http://localhost:3000
- Admin panel: http://localhost:3000/admin.html

Admin panel diakses lewat `/admin.html` dan sengaja tanpa login untuk keperluan demo. Di sana feedback bisa dicari, difilter, diedit, dihapus, dan diubah statusnya.

## Arsitektur

```
Frontend (HTML)  <->  Backend (Express)  <->  Array + file JSON
```

Server membaca `data/feedback.json` ke array saat mulai, lalu menulis ulang file itu setiap kali data berubah. Jika belum ada, file dibuat otomatis dalam keadaan kosong.

**Catatan:** data di `data/feedback.json` adalah data dummy, bukan feedback peserta asli.

## Data & API

Field: `id`, `name`, `eventName`, `rating` (1-5), `comment` (opsional), `status` (`open` atau `resolved`), `createdAt`. Server mengisi `id`, `createdAt`, dan status awal `open`.

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/feedback` | Buat feedback |
| GET | `/api/feedback` | Ambil semua feedback |
| PUT | `/api/feedback/:id` | Ubah status atau field lain |
| DELETE | `/api/feedback/:id` | Hapus feedback |

Input tidak valid dibalas 400, id yang tidak ditemukan dibalas 404.

## Screenshot

![Form feedback](screenshots/form.png)
![Admin panel](screenshots/admin.png)
