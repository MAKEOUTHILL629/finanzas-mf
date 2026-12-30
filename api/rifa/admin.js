const { db, ESTADO_EFECTIVO, pinValido, numerosValidos, json, motivo } = require('./_db');

const ESTADOS = ['disponible', 'apartado', 'comprado'];
// Campos de texto que puede editar el administrador (la columna se llama igual).
const TEXTOS = ['nombre', 'telefono', 'nota', 'medio_pago', 'cuenta_destino', 'pago_desde', 'vendedor', 'vendedor_detalle'];
const CAMPOS = [...TEXTOS, 'monto', 'fecha_pago', 'dinero_entregado'];

function limpiar(campo, v) {
  if (campo === 'dinero_entregado') return v === true;
  if (v === null || v === undefined || v === '') return null;
  if (campo === 'monto') { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n < 100000000 ? n : null; }
  if (campo === 'fecha_pago') return /^\d{4}-\d{2}-\d{2}/.test(String(v)) ? String(v).slice(0, 10) : null;
  return String(v).trim().slice(0, 300) || null;
}

// Administrador: protegido con el PIN (variable RIFA_ADMIN_PIN) en la cabecera x-rifa-pin.
module.exports = async (req, res) => {
  if (!process.env.RIFA_ADMIN_PIN) return json(res, 503, { error: 'Falta la variable RIFA_ADMIN_PIN en Vercel.' });
  if (!pinValido(req)) return json(res, 401, { error: 'PIN incorrecto' });
  try {
    if (req.method === 'GET') {
      const { rows } = await db().query(
        `select numero as n, ${ESTADO_EFECTIVO} as e, ${TEXTOS.join(', ')}, monto,
                to_char(fecha_pago, 'YYYY-MM-DD') as fecha_pago, dinero_entregado, apartado_hasta
           from rifa_numeros order by numero`
      );
      return json(res, 200, { numeros: rows });
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Metodo no permitido' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    // Importar respaldo completo
    if (body.accion === 'importar') {
      const lista = Array.isArray(body.numeros) ? body.numeros : [];
      const cliente = await db().connect();
      try {
        await cliente.query('begin');
        for (const x of lista) {
          const n = Number(x.n);
          if (!Number.isInteger(n) || n < 0 || n > 99) continue;
          const e = ESTADOS.includes(x.e) ? x.e : 'disponible';
          const valores = CAMPOS.map((c) => limpiar(c, x[c]));
          await cliente.query(
            `update rifa_numeros set estado=$2,
               apartado_hasta = case when $2='apartado' then coalesce($3::timestamptz, now() + interval '24 hours') end,
               ${CAMPOS.map((c, i) => `${c}=$${i + 4}`).join(', ')}, actualizado_en=now()
             where numero=$1`,
            [n, e, x.apartado_hasta || null, ...valores]
          );
        }
        await cliente.query('commit');
      } catch (err) { await cliente.query('rollback'); throw err; } finally { cliente.release(); }
      return json(res, 200, { ok: true });
    }

    // Guardar: solo cambian el estado y los campos que vengan en "datos".
    const numeros = numerosValidos(body.numeros);
    const estado = body.estado; // opcional
    const datos = body.datos && typeof body.datos === 'object' ? body.datos : {};
    if (!numeros || (estado !== undefined && !ESTADOS.includes(estado))) return json(res, 400, { error: 'Datos invalidos' });

    const sets = ['actualizado_en = now()'];
    const params = [numeros];
    const poner = (col, v) => { params.push(v); sets.push(`${col} = $${params.length}`); };
    if (estado !== undefined) {
      poner('estado', estado);
      sets.push(estado === 'apartado' ? `apartado_hasta = now() + interval '24 hours'` : `apartado_hasta = null`);
    }
    // Liberar un numero borra todo su registro.
    if (estado === 'disponible') {
      for (const c of CAMPOS) poner(c, limpiar(c, null));
    } else {
      for (const c of CAMPOS) if (Object.prototype.hasOwnProperty.call(datos, c)) poner(c, limpiar(c, datos[c]));
    }

    const cliente = await db().connect();
    try {
      await cliente.query('begin');
      await cliente.query(`update rifa_numeros set ${sets.join(', ')} where numero = any($1::smallint[])`, params);
      // El total recibido se reparte entre los numeros para que las sumas cuadren.
      const total = limpiar('monto', body.montoTotal);
      if (estado !== 'disponible' && body.montoTotal !== undefined) {
        const base = total === null ? null : Math.floor(total / numeros.length);
        const orden = [...numeros].sort((a, b) => a - b);
        for (let i = 0; i < orden.length; i++) {
          const v = total === null ? null : base + (i === 0 ? total - base * orden.length : 0);
          await cliente.query('update rifa_numeros set monto = $2 where numero = $1', [orden[i], v]);
        }
      }
      await cliente.query('commit');
    } catch (err) { await cliente.query('rollback'); throw err; } finally { cliente.release(); }
    json(res, 200, { ok: true });
  } catch (e) {
    console.error(e);
    json(res, 500, { error: motivo(e) });
  }
};
