// Ensambla el sitio final para Vercel (rifa-web en la raiz, finanzas en /app)
//   /            -> rifa (estatica, carpeta ./rifa)
//   /app/*       -> aplicacion de finanzas (build de Angular con base-href /app/)
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';

const angular = 'dist/finanzas-mf/browser';
const salida = 'dist/site';

if (!existsSync('rifa-web/dist/index.html')) { console.error('Falta rifa-web/dist: ejecuta npm --prefix rifa-web run build'); process.exit(1); }
if (!existsSync(angular)) {
  console.error(`No existe ${angular}. Ejecuta antes: ng build --configuration production --base-href /app/`);
  process.exit(1);
}
rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });
cpSync('rifa-web/dist', salida, { recursive: true });
cpSync(angular, `${salida}/app`, { recursive: true });
console.log(`Sitio listo en ${salida}`);
