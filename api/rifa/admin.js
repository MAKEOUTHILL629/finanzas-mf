const { db, ESTADO_EFECTIVO, pinValido, numerosValidos, json } = require('./_db');

// Administrador: protegido con el PIN (variable RIFA_ADMIN_PIN) en la cabecera x-rifa-pin.
module.exports = async (req, res) => {
  if (!pinValido(req)) return json(res, 401, { error: 'PIN incorrecto' });
  try {
    if (req.method === 'GET') {
      const { rows } = await db().query(
        `select numero as n, ${ESTADO_EFECTIVO} as e, nombre, telefono, nota, apartado_hasta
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
          const e = ['disponible', 'apartado', 'comprado'].includes(x.e) ? x.e : 'disponible';
          await cliente.query(
            `update rifa_numeros set estado=$2, nombre=$3, telefono=$4, nota=$5,
               apartado_hasta = case when $2='apartado' then coalesce($6::timestamptz, now() + interval '24 hours') end,
               actualizado_en=now() where numero=$1`,
            [n, e, x.nombre || null, x.telefono || null, x.nota || null, x.apartado_hasta || null]
          );
        }
        await cliente.query('commit');
      } catch (err) { await cliente.query('rollback'); throw err; } finally { cliente.release(); }
      return json(res, 200, { ok: true });
    }

    const numeros = numerosValidos(body.numeros);
    const estado = body.estado;
    if (!numeros || !['disponible', 'apartado', 'comprado'].includes(estado)) {
      return json(res, 400, { error: 'Datos invalidos' });
    }
    const limpio = estado === 'disponible';
    await db().query(
      `update rifa_numeros set estado=$2,
         nombre = case when $5 then null else coalesce($3, nombre) end,
         telefono = case when $5 then null else coalesce($4, telefono) end,
         nota = case when $5 then null else coalesce($6, nota) end,
         apartado_hasta = case when $2='apartado' then now() + interval '24 hours' end,
         actualizado_en = now()
       where numero = any($1::smallint[])`,
      [numeros, estado, body.nombre ?? null, body.telefono ?? null, limpio, body.nota ?? null]
    );
    json(res, 200, { ok: true });
  } catch (e) {
    console.error(e);
    json(res, 500, { error: 'Error del servidor' });
  }
};
