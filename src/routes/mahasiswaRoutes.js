import { Router } from 'express';

/**
 * Registers all /api/mahasiswa routes.
 */
export function createMahasiswaRouter(controller) {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.remove);
  router.post('/:id/matakuliah', controller.enrollToMataKuliah);

  return router;
}
