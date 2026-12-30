const { Pool } = require('pg');
const crypto = require('crypto');

let pool;
function db() {
  if (!pool) {
    let url = (process.env.RIFA_DATABASE_URL || process.env.DATABASE_URL || '').trim().replace(/^["']|["']$/g, '');
    if (!url) throw Object.assign(new Error('Falta DATABASE_URL'), { code: 'SIN_URL' });
    if (url.includes('[YOUR-')) throw Object.assign(new Error('Contrasena sin reemplazar'), { code: 'SIN_CLAVE' });
    // Los parametros tipo ?pgbouncer=true son de Prisma; pg no los necesita.
    url = url.split('?')[0];
    pool = new Pool({ connectionTimeoutMillis: 10000, connectionString: url, max: 3, ssl: { rejectUnauthorized: false } });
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

// Mensaje util para el organizador, sin revelar la cadena de conexion.
function motivo(e) {
  const c = e && e.code;
  if (c === 'SIN_URL') return 'Falta la variable DATABASE_URL en Vercel.';
  if (c === 'SIN_CLAVE') return 'DATABASE_URL todavia tiene [YOUR-DATABASE-PASSWORD]: pon la contrasena real.';
  if (c === '28P01' || c === '28000') return 'La contrasena o el usuario de DATABASE_URL no son correctos.';
  if (c === 'ENOTFOUND' || c === 'ENETUNREACH' || c === 'ETIMEDOUT') return 'No se alcanza el servidor: usa la cadena del pooler (pooler.supabase.com:6543).';
  return 'Error de base de datos (' + (c || 'sin codigo') + ').';
}

module.exports = { motivo, db, ESTADO_EFECTIVO, pinValido, numerosValidos, json };
