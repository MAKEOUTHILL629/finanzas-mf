const { db, numerosValidos, json } = require('./_db');

// Publico: aparta numeros por 24 h. Atomico: o se apartan todos o ninguno.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Metodo no permitido' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const numeros = numerosValidos(body.numeros, 10);
  const nombre = String(body.nombre || '').trim().slice(0, 80);
  const telefono = String(body.telefono || '').replace(/[^\d+]/g, '').slice(0, 20);
  if (!numeros) return json(res, 400, { error: 'Numeros invalidos (maximo 10 por pedido)' });
  if (nombre.length < 2) return json(res, 400, { error: 'Escribe tu nombre' });

  const cliente = await db().connect();
  try {
    await cliente.query('begin');
    const r = await cliente.query(
      `update rifa_numeros
          set estado = 'apartado', nombre = $2, telefono = $3, nota = null, medio_pago = null, cuenta_destino = null,
              pago_desde = null, monto = null, fecha_pago = null, vendedor = null, vendedor_detalle = null, dinero_entregado = false,
              apartado_hasta = now() + interval '24 hours', actualizado_en = now()
        where numero = any($1::smallint[])
          and (estado = 'disponible' or (estado = 'apartado' and apartado_hasta < now()))
        returning numero`,
      [numeros, nombre, telefono || null]
    );
    if (r.rowCount !== numeros.length) {
      await cliente.query('rollback');
      return json(res, 409, { error: 'Alguno de los numeros ya no esta disponible. Recarga e intenta de nuevo.' });
    }
    await cliente.query('commit');
    json(res, 200, { ok: true, numeros: r.rows.map((x) => x.numero).sort((a, b) => a - b) });
  } catch (e) {
    await cliente.query('rollback').catch(() => {});
    console.error(e);
    json(res, 500, { error: 'No se pudo apartar' });
  } finally {
    cliente.release();
  }
};
