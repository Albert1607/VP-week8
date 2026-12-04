import { ensureRecordExists } from './mahasiswaService.js';

/**
 * Creates the Kelas pivot-table service backed by the given Prisma client.
 */
export function createKelasService(prisma) {
  return {
    async enrollMahasiswaInMataKuliah({ mahasiswa_id, matakuliah_id, tanggalKelas, jamKelas }) {
      await ensureRecordExists(prisma.mahasiswa, mahasiswa_id, 'Mahasiswa');
      await ensureRecordExists(prisma.mataKuliah, matakuliah_id, 'MataKuliah');

      return prisma.kelas.create({
        data: {
          mahasiswa_id,
          matakuliah_id,
          tanggalKelas,
          jamKelas,
        },
        include: {
          matakuliah: true,
          mahasiswa: true,
        },
      });
    },
  };
}
