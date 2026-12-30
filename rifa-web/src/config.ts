// Configuración central de la rifa.
export const CFG = {
  responsable: 'Felipe Hernández',
  whatsapp: '573043865837', // código de país + número
  combos: [
    { n: 5, precio: 170000 },
    { n: 3, precio: 105000 },
    { n: 2, precio: 75000 },
    { n: 1, precio: 40000 },
  ],
  precioBase: 40000,
  fechaSorteo: '2027-01-30T22:00:00-05:00', // último sábado de enero
  fechaTexto: 'sábado 30 de enero de 2027',
  quorum: 80,
  pagos: { nequi: '', daviplata: '', bancolombia: '', llave: '@luish9910' },
  videos: { marioKart: 'I-wJSk1xZsw', donkeyKong: 'wxCQ2Ht_UKA' },
  api: '/api/rifa',
  refrescarMs: 20000,
}
export type Estado = 'disponible' | 'apartado' | 'comprado'
