import { asyncHandler, extractStringFields, parsePositiveIntId } from '../utils/http.js';

const MATAKULIAH_FIELDS = [
  { key: 'nama', aliases: ['nama'] },
  { key: 'kode_unik', aliases: ['kode_unik', 'kodeUnik'] },
  { key: 'nama_dosen', aliases: ['nama_dosen', 'namaDosen'] },
  { key: 'link_url_image', aliases: ['link_url_image', 'linkUrlImage'] },
];

/**
 * Creates Express request handlers for MataKuliah and schedule endpoints.
 */
export function createMataKuliahController(mataKuliahService) {
  return {
    create: asyncHandler(async (req, res) => {
      const payload = extractStringFields(req.body, MATAKULIAH_FIELDS);
      const data = await mataKuliahService.createMataKuliah(payload);
      res.status(201).json({
        success: true,
        message: 'MataKuliah berhasil dibuat',
        data,
      });
    }),

    getAll: asyncHandler(async (_req, res) => {
      const data = await mataKuliahService.getAllMataKuliah();
      res.json({
        success: true,
        data,
      });
    }),

    getById: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'MataKuliah ID');
      const data = await mataKuliahService.getMataKuliahById(id);
      res.json({
        success: true,
        data,
      });
    }),

    getJadwal: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'MataKuliah ID');
      const data = await mataKuliahService.getJadwalByMataKuliahId(id);
      res.json({
        success: true,
        data,
      });
    }),

    update: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'MataKuliah ID');
      const payload = extractStringFields(req.body, MATAKULIAH_FIELDS, { partial: true });
      const data = await mataKuliahService.updateMataKuliah(id, payload);
      res.json({
        success: true,
        message: 'MataKuliah berhasil diperbarui',
        data,
      });
    }),

    remove: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'MataKuliah ID');
      const data = await mataKuliahService.deleteMataKuliah(id);
      res.json({
        success: true,
        message: 'MataKuliah berhasil dihapus',
        data,
      });
    }),
  };
}
