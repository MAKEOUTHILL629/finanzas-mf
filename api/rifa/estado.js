const { db, ESTADO_EFECTIVO, json, motivo } = require('./_db');

// Publico: solo numero y estado, nunca datos de personas.
module.exports = async (req, res) => {
  try {
    const { rows } = await db().query(
      `select numero as n, ${ESTADO_EFECTIVO} as e from rifa_numeros order by numero`
    );
    json(res, 200, { numeros: rows });
  } catch (e) {
    console.error(e);
    json(res, 500, { error: 'No se pudo cargar el estado de la rifa', detalle: motivo(e) });
  }
};
