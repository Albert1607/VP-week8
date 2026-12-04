import { HttpError } from '../utils/http.js';

/**
 * Express middleware for unknown API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
}

/**
 * Central Express error handler normalizing HttpError, JSON syntax errors, and Prisma error codes.
 */
export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid',
    });
  }

  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target;
    return res.status(409).json({
      success: false,
      message: target
        ? `Data duplikat: nilai pada ${target} sudah digunakan`
        : 'Data duplikat sudah terdaftar',
    });
  }

  if (err?.code === 'P2003') {
    return res.status(400).json({
      success: false,
      message: 'Relasi foreign key tidak valid',
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Data yang diminta tidak ditemukan',
    });
  }

  console.error('Unhandled API error:', err);
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan internal pada server',
  });
}
