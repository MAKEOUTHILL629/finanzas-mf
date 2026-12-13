// Ensambla el sitio final para Vercel:
//   /            -> rifa (estatica, carpeta ./rifa)
//   /app/*       -> aplicacion de finanzas (build de Angular con base-href /app/)
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';

const angular = 'dist/finanzas-mf/browser';
const salida = 'dist/site';

if (!existsSync(angular)) {
  console.error(`No existe ${angular}. Ejecuta antes: ng build --configuration production --base-href /app/`);
  process.exit(1);
}
rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });
cpSync('rifa', salida, { recursive: true });
cpSync(angular, `${salida}/app`, { recursive: true });
console.log(`Sitio listo en ${salida}`);
