-- CreateTable
CREATE TABLE "matakuliah" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "kode_unik" TEXT NOT NULL,
    "nama_dosen" TEXT NOT NULL,
    "link_url_image" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "nim" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "matakuliah_id" INTEGER NOT NULL,
    "mahasiswa_id" INTEGER NOT NULL,
    "tanggalKelas" TEXT NOT NULL,
    "jamKelas" TEXT NOT NULL,
    CONSTRAINT "kelas_matakuliah_id_fkey" FOREIGN KEY ("matakuliah_id") REFERENCES "matakuliah" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kelas_mahasiswa_id_fkey" FOREIGN KEY ("mahasiswa_id") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "matakuliah_kode_unik_key" ON "matakuliah"("kode_unik");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_nim_key" ON "mahasiswa"("nim");

-- CreateIndex
CREATE INDEX "kelas_matakuliah_id_idx" ON "kelas"("matakuliah_id");

-- CreateIndex
CREATE INDEX "kelas_mahasiswa_id_idx" ON "kelas"("mahasiswa_id");
