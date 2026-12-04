import { Router } from 'express';

/**
 * Registers /api/kelas pivot-table enrollment routes.
 */
export function createKelasRouter(mahasiswaController) {
  const router = Router();

  router.post('/', mahasiswaController.enrollToMataKuliah);

  return router;
}
