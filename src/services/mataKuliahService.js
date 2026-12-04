import { HttpError } from '../utils/http.js';
import { ensureRecordExists } from './mahasiswaService.js';

/**
 * Maps a MataKuliah record with nested Kelas rows into a view containing unique enrolled students.
 */
function formatCourseWithUniqueStudents(course) {
  const uniqueStudents = new Map();
  for (const entry of course.kelas) {
    if (!uniqueStudents.has(entry.mahasiswa.id)) {
      uniqueStudents.set(entry.mahasiswa.id, entry.mahasiswa);
    }
  }

  return {
    id: course.id,
    nama: course.nama,
    kode_unik: course.kode_unik,
    nama_dosen: course.nama_dosen,
    link_url_image: course.link_url_image,
    mahasiswa: Array.from(uniqueStudents.values()),
  };
}

/**
 * Creates the MataKuliah service backed by the given Prisma client.
 */
export function createMataKuliahService(prisma) {
  return {
    async createMataKuliah(data) {
      return prisma.mataKuliah.create({ data });
    },

    async getAllMataKuliah() {
      const courses = await prisma.mataKuliah.findMany({
        orderBy: { id: 'asc' },
        include: {
          kelas: {
            orderBy: { id: 'asc' },
            include: { mahasiswa: true },
          },
        },
      });
      return courses.map(formatCourseWithUniqueStudents);
    },

    async getMataKuliahById(id) {
      const course = await prisma.mataKuliah.findUnique({
        where: { id },
        include: {
          kelas: {
            orderBy: { id: 'asc' },
            include: { mahasiswa: true },
          },
        },
      });
      if (!course) {
        throw new HttpError(404, `MataKuliah dengan ID ${id} tidak ditemukan`);
      }
      return formatCourseWithUniqueStudents(course);
    },

    async getJadwalByMataKuliahId(id) {
      const course = await prisma.mataKuliah.findUnique({
        where: { id },
        include: {
          kelas: {
            orderBy: [{ tanggalKelas: 'asc' }, { jamKelas: 'asc' }, { id: 'asc' }],
            include: { mahasiswa: true },
          },
        },
      });
      if (!course) {
        throw new HttpError(404, `MataKuliah dengan ID ${id} tidak ditemukan`);
      }

      return {
        matakuliah: {
          id: course.id,
          nama: course.nama,
          kode_unik: course.kode_unik,
          nama_dosen: course.nama_dosen,
          link_url_image: course.link_url_image,
        },
        jadwal: course.kelas.map((item) => ({
          id: item.id,
          matakuliah_id: item.matakuliah_id,
          mahasiswa_id: item.mahasiswa_id,
          tanggalKelas: item.tanggalKelas,
          jamKelas: item.jamKelas,
          mahasiswa: item.mahasiswa,
        })),
      };
    },

    async updateMataKuliah(id, data) {
      await ensureRecordExists(prisma.mataKuliah, id, 'MataKuliah');
      return prisma.mataKuliah.update({
        where: { id },
        data,
      });
    },

    async deleteMataKuliah(id) {
      await ensureRecordExists(prisma.mataKuliah, id, 'MataKuliah');
      return prisma.mataKuliah.delete({ where: { id } });
    },
  };
}
