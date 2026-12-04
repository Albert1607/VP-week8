import path from 'node:path';
import { pathToFileURL } from 'node:url';
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

/**
 * Seeds the database with the dummy MataKuliah, Mahasiswa, and Kelas data.
 * Uses 2 courses, 2 students per course, plus 1 extra student enrolled in both courses.
 */
export async function seedDatabase(prisma, { reset = false } = {}) {
  if (reset) {
    await prisma.kelas.deleteMany();
    await prisma.mahasiswa.deleteMany();
    await prisma.mataKuliah.deleteMany();
  } else {
    const existingCourses = await prisma.mataKuliah.count();
    if (existingCourses > 0) {
      return { skipped: true };
    }
  }

  const mk1 = await prisma.mataKuliah.create({
    data: {
      nama: 'Pemrograman Web Backend',
      kode_unik: 'IF301',
      nama_dosen: 'Dr. Budi Santoso, M.Kom.',
      link_url_image: 'https://picsum.photos/seed/if301/600/400',
    },
  });

  const mk2 = await prisma.mataKuliah.create({
    data: {
      nama: 'Basis Data Lanjut',
      kode_unik: 'IF302',
      nama_dosen: 'Ir. Siti Aminah, M.T.',
      link_url_image: 'https://picsum.photos/seed/if302/600/400',
    },
  });

  const mhsData = [
    { nama: 'Andi Pratama', nim: '2024001' },
    { nama: 'Bella Kusuma', nim: '2024002' },
    { nama: 'Citra Dewi', nim: '2024003' },
    { nama: 'Dimas Saputra', nim: '2024004' },
    { nama: 'Eka Wijaya', nim: '2024005' },
  ];

  const mahasiswaList = [];
  for (const data of mhsData) {
    mahasiswaList.push(await prisma.mahasiswa.create({ data }));
  }

  const [andi, bella, citra, dimas, eka] = mahasiswaList;

  await prisma.kelas.createMany({
    data: [
      {
        matakuliah_id: mk1.id,
        mahasiswa_id: andi.id,
        tanggalKelas: '2026-12-07',
        jamKelas: '08:00 - 10:30',
      },
      {
        matakuliah_id: mk1.id,
        mahasiswa_id: bella.id,
        tanggalKelas: '2026-12-07',
        jamKelas: '08:00 - 10:30',
      },
      {
        matakuliah_id: mk1.id,
        mahasiswa_id: eka.id,
        tanggalKelas: '2026-12-07',
        jamKelas: '08:00 - 10:30',
      },
      {
        matakuliah_id: mk1.id,
        mahasiswa_id: eka.id,
        tanggalKelas: '2026-12-14',
        jamKelas: '08:00 - 10:30',
      },
      {
        matakuliah_id: mk2.id,
        mahasiswa_id: citra.id,
        tanggalKelas: '2026-12-08',
        jamKelas: '13:00 - 15:30',
      },
      {
        matakuliah_id: mk2.id,
        mahasiswa_id: dimas.id,
        tanggalKelas: '2026-12-08',
        jamKelas: '13:00 - 15:30',
      },
      {
        matakuliah_id: mk2.id,
        mahasiswa_id: eka.id,
        tanggalKelas: '2026-12-08',
        jamKelas: '13:00 - 15:30',
      },
    ],
  });

  return {
    skipped: false,
    matakuliah: [mk1, mk2],
    mahasiswa: mahasiswaList,
  };
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  const prisma = new PrismaClient();
  const reset = process.argv.includes('--reset');
  seedDatabase(prisma, { reset })
    .then((result) => {
      if (result.skipped) {
        console.log('Seed skipped: database already contains MataKuliah data.');
      } else {
        console.log(
          `Seeded ${result.matakuliah.length} MataKuliah, ${result.mahasiswa.length} Mahasiswa, and Kelas schedules.`,
        );
      }
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
