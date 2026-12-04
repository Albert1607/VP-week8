# Akademik API (Express.js)

REST API sederhana menggunakan Express.js dan Prisma ORM untuk mengelola data **MataKuliah**, **Mahasiswa**, dan pivot tabel **Kelas** (relasi many-to-many).

## Struktur Database (`akademik`)

1. **`matakuliah`**
   - `id` (Int, Primary Key, Auto Increment)
   - `nama` (String)
   - `kode_unik` (String, Unique)
   - `nama_dosen` (String)
   - `link_url_image` (String)
2. **`mahasiswa`**
   - `id` (Int, Primary Key, Auto Increment)
   - `nama` (String)
   - `nim` (String, Unique)
3. **`kelas`** (Pivot Table)
   - `id` (Int, Primary Key, Auto Increment)
   - `matakuliah_id` (Int, Foreign Key -> `matakuliah.id`, `ON DELETE CASCADE`)
   - `mahasiswa_id` (Int, Foreign Key -> `mahasiswa.id`, `ON DELETE CASCADE`)
   - `tanggalKelas` (String)
   - `jamKelas` (String)

## Menjalankan Proyek (Langsung Siap Jalan dengan SQLite)

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm start
```

Server berjalan di `http://localhost:3000`.

## Opsi Menggunakan MySQL (XAMPP)

Proyek ini sudah dikonfigurasi dengan SQLite (`prisma/akademik.db`) agar langsung dapat dijalankan dan dites di Postman tanpa setup server database tambahan.

Jika ingin menjalankan database `akademik` di **MySQL / XAMPP**:

1. Jalankan **MySQL** di XAMPP.
2. Import file [database/akademik_mysql.sql](database/akademik_mysql.sql) lewat phpMyAdmin atau CLI MySQL.
3. Ubah `provider = "sqlite"` menjadi `provider = "mysql"` di [prisma/schema.prisma](prisma/schema.prisma).
4. Atur `DATABASE_URL="mysql://root:@localhost:3306/akademik"` (sesuaikan port MySQL, umumnya `3306`) di `.env`, lalu jalankan `npx prisma generate` dan `npm start`.

## Daftar Endpoint API

### Mahasiswa
| Fitur | Method & Path | Body JSON |
| --- | --- | --- |
| 1. Create Mahasiswa | `POST /api/mahasiswa` | `{ "nama": "...", "nim": "..." }` |
| 2. Get All Mahasiswa | `GET /api/mahasiswa` | - |
| 2b. Get Mahasiswa by ID | `GET /api/mahasiswa/:id` | - |
| 3. Update Mahasiswa by ID | `PUT /api/mahasiswa/:id` | `{ "nama": "...", "nim": "..." }` |
| 4. Delete Mahasiswa by ID | `DELETE /api/mahasiswa/:id` | - |
| 5. Enroll Mahasiswa ke MataKuliah | `POST /api/mahasiswa/:id/matakuliah` atau `POST /api/kelas` | `{ "matakuliah_id": 1, "tanggalKelas": "2026-12-21", "jamKelas": "08:00 - 10:30" }` |

### MataKuliah
| Fitur | Method & Path | Body JSON |
| --- | --- | --- |
| 1. Create MataKuliah | `POST /api/matakuliah` | `{ "nama": "...", "kode_unik": "...", "nama_dosen": "...", "link_url_image": "..." }` |
| 2. Get All MataKuliah + Mahasiswa (unik) | `GET /api/matakuliah` | - |
| 2b. Get MataKuliah by ID + Mahasiswa (unik) | `GET /api/matakuliah/:id` | - |
| 3. Get Jadwal Kelas by MataKuliah ID | `GET /api/matakuliah/:id/jadwal` | - |
| 4. Update MataKuliah by ID | `PUT /api/matakuliah/:id` | `{ "nama": "...", ... }` |
| 5. Delete MataKuliah by ID | `DELETE /api/matakuliah/:id` | - |

## Testing di Postman

Import file koleksi Postman [postman/akademik-api.postman_collection.json](postman/akademik-api.postman_collection.json) ke aplikasi **Postman**, pastikan server berjalan (`npm start`), lalu jalankan setiap request.

## Automated Tests

```bash
npm test
```
