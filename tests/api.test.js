import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../prisma/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const testDbPath = path.join(projectRoot, 'prisma', 'test.db');
const testDatabaseUrl = `file:${testDbPath}`;

let prisma;
let server;
let baseUrl;

async function requestJson(routePath, options = {}) {
  const response = await fetch(`${baseUrl}${routePath}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Akademik Express API', () => {
  before(async () => {
    if (fs.existsSync(testDbPath)) {
      fs.rmSync(testDbPath, { force: true });
    }

    execSync('npx prisma db push --skip-generate', {
      cwd: projectRoot,
      env: { ...process.env, DATABASE_URL: testDatabaseUrl },
      stdio: 'pipe',
    });

    prisma = new PrismaClient({
      datasources: { db: { url: testDatabaseUrl } },
    });
    await prisma.$connect();
    await seedDatabase(prisma, { reset: true });

    const app = createApp({ prisma });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (prisma) {
      await prisma.$disconnect();
    }
    for (const suffix of ['', '-journal', '-wal', '-shm']) {
      const target = `${testDbPath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
    }
  });

  it('memiliki dummy data sesuai spesifikasi (2 MataKuliah, 2+2+1 Mahasiswa, unik per MataKuliah)', async () => {
    const mhsRes = await requestJson('/api/mahasiswa');
    assert.equal(mhsRes.status, 200);
    assert.equal(mhsRes.body.data.length, 5);

    const mkRes = await requestJson('/api/matakuliah');
    assert.equal(mkRes.status, 200);
    assert.equal(mkRes.body.data.length, 2);

    const [mk1, mk2] = mkRes.body.data;
    assert.deepEqual(
      mk1.mahasiswa.map((m) => m.nim),
      ['2024001', '2024002', '2024005'],
    );
    assert.deepEqual(
      mk2.mahasiswa.map((m) => m.nim),
      ['2024003', '2024004', '2024005'],
    );
  });

  it('menjalankan foreign key constraint di level database pada tabel kelas', async () => {
    await assert.rejects(
      () =>
        prisma.kelas.create({
          data: {
            matakuliah_id: 9999,
            mahasiswa_id: 1,
            tanggalKelas: '2026-12-20',
            jamKelas: '09:00',
          },
        }),
      (err) => err?.code === 'P2003',
    );
  });

  it('mendukung CRUD Mahasiswa lengkap dan validasi input', async () => {
    const createRes = await requestJson('/api/mahasiswa', {
      method: 'POST',
      body: JSON.stringify({ nama: 'Fajar Nugroho', nim: '2024006' }),
    });
    assert.equal(createRes.status, 201);
    const createdId = createRes.body.data.id;
    assert.equal(createRes.body.data.nama, 'Fajar Nugroho');

    const dupRes = await requestJson('/api/mahasiswa', {
      method: 'POST',
      body: JSON.stringify({ nama: 'Duplikat', nim: '2024006' }),
    });
    assert.equal(dupRes.status, 409);

    const badRes = await requestJson('/api/mahasiswa', {
      method: 'POST',
      body: JSON.stringify({ nama: '' }),
    });
    assert.equal(badRes.status, 400);

    const updateRes = await requestJson(`/api/mahasiswa/${createdId}`, {
      method: 'PUT',
      body: JSON.stringify({ nama: 'Fajar Nugroho Updated' }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.nama, 'Fajar Nugroho Updated');

    const deleteRes = await requestJson(`/api/mahasiswa/${createdId}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 200);

    const notFoundRes = await requestJson(`/api/mahasiswa/${createdId}`);
    assert.equal(notFoundRes.status, 404);
  });

  it('menambahkan Mahasiswa ke MataKuliah beserta tanggal dan jam kelas tanpa menduplikasi mahasiswa di list MataKuliah', async () => {
    const mhsRes = await requestJson('/api/mahasiswa', {
      method: 'POST',
      body: JSON.stringify({ nama: 'Gita Lestari', nim: '2024007' }),
    });
    const mhsId = mhsRes.body.data.id;

    const mkRes = await requestJson('/api/matakuliah', {
      method: 'POST',
      body: JSON.stringify({
        nama: 'Jaringan Komputer',
        kode_unik: 'IF303',
        nama_dosen: 'Dr. Rina Marlina',
        link_url_image: 'https://picsum.photos/seed/if303/600/400',
      }),
    });
    assert.equal(mkRes.status, 201);
    const mkId = mkRes.body.data.id;

    const enroll1 = await requestJson(`/api/mahasiswa/${mhsId}/matakuliah`, {
      method: 'POST',
      body: JSON.stringify({
        matakuliah_id: mkId,
        tanggalKelas: '2026-12-10',
        jamKelas: '10:00 - 12:00',
      }),
    });
    assert.equal(enroll1.status, 201);

    const enroll2 = await requestJson('/api/kelas', {
      method: 'POST',
      body: JSON.stringify({
        mahasiswa_id: mhsId,
        matakuliah_id: mkId,
        tanggalKelas: '2026-12-17',
        jamKelas: '10:00 - 12:00',
      }),
    });
    assert.equal(enroll2.status, 201);

    const singleMk = await requestJson(`/api/matakuliah/${mkId}`);
    assert.equal(singleMk.status, 200);
    assert.equal(singleMk.body.data.mahasiswa.length, 1);
    assert.equal(singleMk.body.data.mahasiswa[0].id, mhsId);

    const jadwalRes = await requestJson(`/api/matakuliah/${mkId}/jadwal`);
    assert.equal(jadwalRes.status, 200);
    assert.equal(jadwalRes.body.data.jadwal.length, 2);
    assert.deepEqual(
      jadwalRes.body.data.jadwal.map((j) => ({
        tanggalKelas: j.tanggalKelas,
        jamKelas: j.jamKelas,
      })),
      [
        { tanggalKelas: '2026-12-10', jamKelas: '10:00 - 12:00' },
        { tanggalKelas: '2026-12-17', jamKelas: '10:00 - 12:00' },
      ],
    );

    const updateMk = await requestJson(`/api/matakuliah/${mkId}`, {
      method: 'PUT',
      body: JSON.stringify({ nama: 'Jaringan Komputer Lanjut' }),
    });
    assert.equal(updateMk.status, 200);
    assert.equal(updateMk.body.data.nama, 'Jaringan Komputer Lanjut');

    const deleteMk = await requestJson(`/api/matakuliah/${mkId}`, {
      method: 'DELETE',
    });
    assert.equal(deleteMk.status, 200);

    const remainingKelas = await prisma.kelas.count({ where: { matakuliah_id: mkId } });
    assert.equal(remainingKelas, 0);

    await requestJson(`/api/mahasiswa/${mhsId}`, { method: 'DELETE' });
  });
});
