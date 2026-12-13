const { Pool } = require('pg');
const crypto = require('crypto');

let pool;
function db() {
  if (!pool) {
    const url = process.env.RIFA_DATABASE_URL || process.env.DATABASE_URL;
    if (!url) throw new Error('Falta DATABASE_URL');
    pool = new Pool({ connectionString: url, max: 3, ssl: { rejectUnauthorized: false } });
  }
  return pool;
}

// Un apartado vencido (24 h) cuenta como disponible.
const ESTADO_EFECTIVO = `case when estado = 'apartado' and apartado_hasta < now() then 'disponible' else estado end`;

function pinValido(req) {
  const esperado = process.env.RIFA_ADMIN_PIN;
  const dado = String(req.headers['x-rifa-pin'] || '');
  if (!esperado || !dado) return false;
  const a = crypto.createHash('sha256').update(esperado).digest();
  const b = crypto.createHash('sha256').update(dado).digest();
  return crypto.timingSafeEqual(a, b);
}

function numerosValidos(lista, max = 100) {
  if (!Array.isArray(lista) || lista.length === 0 || lista.length > max) return null;
  const set = new Set();
  for (const n of lista) {
    const v = Number(n);
    if (!Number.isInteger(v) || v < 0 || v > 99) return null;
    set.add(v);
  }
  return [...set];
}

function json(res, codigo, cuerpo) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(codigo).json(cuerpo);
}

module.exports = { db, ESTADO_EFECTIVO, pinValido, numerosValidos, json };
