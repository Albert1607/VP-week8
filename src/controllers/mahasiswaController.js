import {
  asyncHandler,
  extractStringFields,
  parsePositiveIntId,
  pickField,
} from '../utils/http.js';

const MAHASISWA_FIELDS = [
  { key: 'nama', aliases: ['nama'] },
  { key: 'nim', aliases: ['nim'] },
];

const KELAS_SCHEDULE_FIELDS = [
  { key: 'tanggalKelas', aliases: ['tanggalKelas', 'tanggal_kelas'] },
  { key: 'jamKelas', aliases: ['jamKelas', 'jam_kelas'] },
];

/**
 * Creates Express request handlers for Mahasiswa and enrollment endpoints.
 */
export function createMahasiswaController(mahasiswaService, kelasService) {
  return {
    create: asyncHandler(async (req, res) => {
      const payload = extractStringFields(req.body, MAHASISWA_FIELDS);
      const data = await mahasiswaService.createMahasiswa(payload);
      res.status(201).json({
        success: true,
        message: 'Mahasiswa berhasil dibuat',
        data,
      });
    }),

    getAll: asyncHandler(async (_req, res) => {
      const data = await mahasiswaService.getAllMahasiswa();
      res.json({
        success: true,
        data,
      });
    }),

    getById: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'Mahasiswa ID');
      const data = await mahasiswaService.getMahasiswaById(id);
      res.json({
        success: true,
        data,
      });
    }),

    update: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'Mahasiswa ID');
      const payload = extractStringFields(req.body, MAHASISWA_FIELDS, { partial: true });
      const data = await mahasiswaService.updateMahasiswa(id, payload);
      res.json({
        success: true,
        message: 'Mahasiswa berhasil diperbarui',
        data,
      });
    }),

    remove: asyncHandler(async (req, res) => {
      const id = parsePositiveIntId(req.params.id, 'Mahasiswa ID');
      const data = await mahasiswaService.deleteMahasiswa(id);
      res.json({
        success: true,
        message: 'Mahasiswa berhasil dihapus',
        data,
      });
    }),

    enrollToMataKuliah: asyncHandler(async (req, res) => {
      const rawMahasiswaId =
        req.params.id !== undefined
          ? req.params.id
          : pickField(req.body, ['mahasiswa_id', 'mahasiswaId']);
      const mahasiswa_id = parsePositiveIntId(rawMahasiswaId, 'mahasiswa_id');

      const rawMataKuliahId = pickField(req.body, ['matakuliah_id', 'matakuliahId']);
      const matakuliah_id = parsePositiveIntId(rawMataKuliahId, 'matakuliah_id');

      const schedule = extractStringFields(req.body, KELAS_SCHEDULE_FIELDS);

      const data = await kelasService.enrollMahasiswaInMataKuliah({
        mahasiswa_id,
        matakuliah_id,
        ...schedule,
      });

      res.status(201).json({
        success: true,
        message: 'Mahasiswa berhasil ditambahkan ke MataKuliah',
        data,
      });
    }),
  };
}
