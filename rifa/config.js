// Configuración central de la rifa. Edita aquí lo que cambie.
window.RIFA = {
  responsable: 'Felipe Hernández',
  // WhatsApp del organizador: código de país + número, sin + ni espacios. Ej: '573001234567'.
  // Si queda vacío, WhatsApp deja elegir el contacto al abrir el mensaje.
  whatsapp: '573043865837',
  precioBase: 40000,
  combos: [
    { n: 5, precio: 170000 },
    { n: 3, precio: 105000 },
    { n: 2, precio: 75000 },
    { n: 1, precio: 40000 },
  ],
  // Fecha del sorteo (hora Colombia, UTC-5): sábado 26 de diciembre de 2026, 11:00 p. m. aprox. (Lotería de Boyacá)
  fechaSorteo: '2026-12-26T22:00:00-05:00',
  quorum: 80, // % mínimo de boletas pagas
  // Datos de pago que se muestran al apartar (déjalos vacíos para ocultar el que no uses)
  pagos: {
    nequi: '',
    daviplata: '',
    bancolombia: '',
    llave: '@luish9910',
  },
  videos: {
    marioKart: 'I-wJSk1xZsw',
    donkeyKong: 'wxCQ2Ht_UKA',
  },
  api: '/api/rifa',
  refrescarCadaMs: 20000,
};
