import { HttpError } from '../utils/http.js';

/**
 * Ensures a record exists by ID or throws a 404 HttpError.
 */
export async function ensureRecordExists(delegate, id, entityName) {
  const record = await delegate.findUnique({ where: { id } });
  if (!record) {
    throw new HttpError(404, `${entityName} dengan ID ${id} tidak ditemukan`);
  }
  return record;
}

/**
 * Creates the Mahasiswa service backed by the given Prisma client.
 */
export function createMahasiswaService(prisma) {
  return {
    async createMahasiswa(data) {
      return prisma.mahasiswa.create({ data });
    },

    async getAllMahasiswa() {
      return prisma.mahasiswa.findMany({
        orderBy: { id: 'asc' },
      });
    },

    async getMahasiswaById(id) {
      const mahasiswa = await prisma.mahasiswa.findUnique({
        where: { id },
        include: {
          kelas: {
            orderBy: [{ tanggalKelas: 'asc' }, { jamKelas: 'asc' }, { id: 'asc' }],
            include: { matakuliah: true },
          },
        },
      });
      if (!mahasiswa) {
        throw new HttpError(404, `Mahasiswa dengan ID ${id} tidak ditemukan`);
      }
      return mahasiswa;
    },

    async updateMahasiswa(id, data) {
      await ensureRecordExists(prisma.mahasiswa, id, 'Mahasiswa');
      return prisma.mahasiswa.update({
        where: { id },
        data,
      });
    },

    async deleteMahasiswa(id) {
      await ensureRecordExists(prisma.mahasiswa, id, 'Mahasiswa');
      return prisma.mahasiswa.delete({ where: { id } });
    },
  };
}
