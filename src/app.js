import express from 'express';
import cors from 'cors';
import { getPrismaClient } from './db/prisma.js';
import { createMahasiswaService } from './services/mahasiswaService.js';
import { createMataKuliahService } from './services/mataKuliahService.js';
import { createKelasService } from './services/kelasService.js';
import { createMahasiswaController } from './controllers/mahasiswaController.js';
import { createMataKuliahController } from './controllers/mataKuliahController.js';
import { createMahasiswaRouter } from './routes/mahasiswaRoutes.js';
import { createMataKuliahRouter } from './routes/mataKuliahRoutes.js';
import { createKelasRouter } from './routes/kelasRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Builds and configures the Express application instance.
 */
export function createApp({ prisma = getPrismaClient() } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const mahasiswaService = createMahasiswaService(prisma);
  const mataKuliahService = createMataKuliahService(prisma);
  const kelasService = createKelasService(prisma);

  const mahasiswaController = createMahasiswaController(mahasiswaService, kelasService);
  const mataKuliahController = createMataKuliahController(mataKuliahService);

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'API Akademik (MataKuliah, Mahasiswa, Kelas)',
      endpoints: {
        mahasiswa: '/api/mahasiswa',
        matakuliah: '/api/matakuliah',
        kelas: '/api/kelas',
        health: '/health',
      },
    });
  });

  app.get('/health', (_req, res) => {
    res.json({ success: true, status: 'ok' });
  });

  app.use('/api/mahasiswa', createMahasiswaRouter(mahasiswaController));
  app.use('/api/matakuliah', createMataKuliahRouter(mataKuliahController));
  app.use('/api/kelas', createKelasRouter(mahasiswaController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
