CREATE DATABASE IF NOT EXISTS `akademik`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `akademik`;

DROP TABLE IF EXISTS `kelas`;
DROP TABLE IF EXISTS `mahasiswa`;
DROP TABLE IF EXISTS `matakuliah`;

CREATE TABLE `matakuliah` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(255) NOT NULL,
  `kode_unik` VARCHAR(100) NOT NULL,
  `nama_dosen` VARCHAR(255) NOT NULL,
  `link_url_image` VARCHAR(500) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matakuliah_kode_unik` (`kode_unik`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mahasiswa` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(255) NOT NULL,
  `nim` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_mahasiswa_nim` (`nim`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `kelas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `matakuliah_id` INT NOT NULL,
  `mahasiswa_id` INT NOT NULL,
  `tanggalKelas` VARCHAR(50) NOT NULL,
  `jamKelas` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_kelas_matakuliah_id` (`matakuliah_id`),
  KEY `idx_kelas_mahasiswa_id` (`mahasiswa_id`),
  CONSTRAINT `fk_kelas_matakuliah`
    FOREIGN KEY (`matakuliah_id`) REFERENCES `matakuliah` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_kelas_mahasiswa`
    FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dummy Data: 2 MataKuliah
INSERT INTO `matakuliah` (`id`, `nama`, `kode_unik`, `nama_dosen`, `link_url_image`) VALUES
  (1, 'Pemrograman Web Backend', 'IF301', 'Dr. Budi Santoso, M.Kom.', 'https://picsum.photos/seed/if301/600/400'),
  (2, 'Basis Data Lanjut', 'IF302', 'Ir. Siti Aminah, M.T.', 'https://picsum.photos/seed/if302/600/400');

-- Dummy Data: 5 Mahasiswa (2 di MK 1, 2 di MK 2, 1 di kedua MK)
INSERT INTO `mahasiswa` (`id`, `nama`, `nim`) VALUES
  (1, 'Andi Pratama', '2024001'),
  (2, 'Bella Kusuma', '2024002'),
  (3, 'Citra Dewi', '2024003'),
  (4, 'Dimas Saputra', '2024004'),
  (5, 'Eka Wijaya', '2024005');

-- Dummy Data: Pivot Tabel Kelas
INSERT INTO `kelas` (`matakuliah_id`, `mahasiswa_id`, `tanggalKelas`, `jamKelas`) VALUES
  (1, 1, '2026-12-07', '08:00 - 10:30'),
  (1, 2, '2026-12-07', '08:00 - 10:30'),
  (1, 5, '2026-12-07', '08:00 - 10:30'),
  (1, 5, '2026-12-14', '08:00 - 10:30'),
  (2, 3, '2026-12-08', '13:00 - 15:30'),
  (2, 4, '2026-12-08', '13:00 - 15:30'),
  (2, 5, '2026-12-08', '13:00 - 15:30');
