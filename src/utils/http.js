/**
 * Custom HTTP error with an explicit status code and optional structured details.
 */
export class HttpError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Wraps an async Express route handler and forwards rejections to next().
 */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Parses and validates a positive integer identifier from route params or body.
 */
export function parsePositiveIntId(rawValue, fieldName = 'ID') {
  const normalized = String(rawValue ?? '').trim();
  if (!/^\d+$/.test(normalized)) {
    throw new HttpError(400, `${fieldName} harus berupa bilangan bulat positif`);
  }
  const parsed = Number(normalized);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `${fieldName} harus berupa bilangan bulat positif`);
  }
  return parsed;
}

/**
 * Picks the first defined value from a request body across accepted key aliases.
 */
export function pickField(body, aliases) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return undefined;
  }
  for (const key of aliases) {
    if (Object.hasOwn(body, key) && body[key] !== undefined) {
      return body[key];
    }
  }
  return undefined;
}

/**
 * Extracts and validates non-empty string fields according to field definitions.
 * When partial is false, all fields are required; when true, at least one must be provided.
 */
export function extractStringFields(body, fieldSpecs, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body harus berupa JSON object');
  }

  const data = {};
  const missing = [];
  const invalid = [];

  for (const spec of fieldSpecs) {
    const raw = pickField(body, spec.aliases);
    if (raw === undefined) {
      if (!partial) {
        missing.push(spec.key);
      }
      continue;
    }

    if (typeof raw !== 'string' || raw.trim().length === 0) {
      invalid.push(spec.key);
      continue;
    }

    data[spec.key] = raw.trim();
  }

  if (missing.length > 0 || invalid.length > 0) {
    const parts = [];
    if (missing.length > 0) {
      parts.push(`Field wajib diisi: ${missing.join(', ')}`);
    }
    if (invalid.length > 0) {
      parts.push(`Field harus berupa string non-kosong: ${invalid.join(', ')}`);
    }
    throw new HttpError(400, parts.join('. '));
  }

  if (partial && Object.keys(data).length === 0) {
    const allowed = fieldSpecs.map((spec) => spec.key).join(', ');
    throw new HttpError(400, `Minimal satu field harus diisi (${allowed})`);
  }

  return data;
}
