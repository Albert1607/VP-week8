import { Router } from 'express';

/**
 * Registers all /api/matakuliah routes.
 */
export function createMataKuliahRouter(controller) {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.get('/:id/jadwal', controller.getJadwal);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
