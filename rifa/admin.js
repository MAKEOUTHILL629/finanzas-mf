(function () {
  const C = window.RIFA;
  const $ = (s) => document.querySelector(s);
  const dos = (n) => String(n).padStart(2, '0');
  const toast = (t) => window.RIFA_TOAST(t);
  const caja = $('#adminCaja');
  let pin = sessionStorage.getItem('rifa_pin') || '';
  let datos = [];            // [{n,e,nombre,telefono,nota,apartado_hasta}]
  let sel = new Set();

  const abrir = () => { $('#mAdmin').classList.add('ver'); pin ? cargar() : login(); };
  const cerrar = () => $('#mAdmin').classList.remove('ver');
  $('#btnAdmin').onclick = abrir;
  $('#mAdmin').onclick = (e) => e.target.id === 'mAdmin' && cerrar();
  if (new URLSearchParams(location.search).get('admin') === 'true') abrir();

  function login(msg) {
    caja.className = 'caja';
    caja.innerHTML = `<h3>Administrador</h3><label for="aPin">PIN</label><input type="password" id="aPin" inputmode="numeric" autocomplete="off"><div class="error">${msg || ''}</div>
      <div class="acciones"><button class="btn btn-oscuro" id="aCerrar">Cerrar</button><button class="btn btn-rojo" id="aEntrar">Entrar</button></div>`;
    $('#aCerrar').onclick = cerrar;
    const entrar = () => { pin = $('#aPin').value.trim(); if (pin) cargar(); };
    $('#aEntrar').onclick = entrar;
    $('#aPin').onkeydown = (e) => e.key === 'Enter' && entrar();
    setTimeout(() => $('#aPin').focus(), 50);
  }

  async function api(metodo, cuerpo) {
    const r = await fetch(C.api + '/admin', { method: metodo, headers: { 'Content-Type': 'application/json', 'x-rifa-pin': pin }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { pin = ''; sessionStorage.removeItem('rifa_pin'); login('PIN incorrecto'); throw new Error('pin'); }
    if (!r.ok) throw new Error(d.error || 'Error');
    return d;
  }

  async function cargar() {
    try {
      const d = await api('GET');
      sessionStorage.setItem('rifa_pin', pin);
      datos = d.numeros; vista();
    } catch (e) { if (e.message !== 'pin') toast(e.message); }
  }

  function conteos() {
    const c = { disponible: 0, apartado: 0, comprado: 0 };
    datos.forEach((x) => c[x.e]++);
    return c;
  }

  function vista() {
    const c = conteos();
    caja.className = 'caja ancha';
    caja.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <h3>Administrador</h3>
        <div><span class="filtro">Disponibles <em>${c.disponible}</em></span> <span class="filtro">Apartados <em>${c.apartado}</em></span> <span class="filtro">Comprados <em>${c.comprado}</em></span></div>
      </div>
      <div class="admin-grid">
        <div>
          <p class="sub" style="margin:0 0 10px">Toca números para seleccionarlos y luego cambia su estado.</p>
          <div class="grilla" id="aGrilla"></div>
          <label for="aNombre">Nombre del comprador (opcional)</label><input type="text" id="aNombre">
          <label for="aTel">Celular (opcional)</label><input type="tel" id="aTel">
          <label for="aNota">Nota interna (opcional)</label><input type="text" id="aNota">
          <div class="admin-barra">
            <button class="btn btn-wa" data-s="disponible" style="background:#e8f8ef;color:#0b6b3c">Disponible</button>
            <button class="btn" data-s="apartado" style="background:#fff1d6;color:#8a5a00">Apartado</button>
            <button class="btn btn-oscuro" data-s="comprado">Comprado</button>
            <button class="btn" id="aLimpiar" style="background:#eee">Limpiar selección</button>
          </div>
        </div>
        <div>
          <div class="lista"><table><thead><tr><th>N°</th><th>Estado</th><th>Nombre</th><th>Nota</th></tr></thead><tbody>
            ${datos.filter((x) => x.e !== 'disponible').map((x) => `<tr><td><b>${dos(x.n)}</b></td><td>${x.e}</td><td>${esc(x.nombre || '')}${x.telefono ? '<br><small>' + esc(x.telefono) + '</small>' : ''}</td><td>${esc(x.nota || '')}</td></tr>`).join('') || '<tr><td colspan="4">Aún no hay números vendidos ni apartados</td></tr>'}
          </tbody></table></div>
          <div class="admin-barra">
            <button class="btn btn-rojo" id="aImagen">Imagen para WhatsApp</button>
            <button class="btn btn-oscuro" id="aExp">Exportar JSON</button>
            <button class="btn btn-oscuro" id="aImp">Importar JSON</button>
            <button class="btn" id="aSalir" style="background:#eee">Salir</button>
          </div>
          <input type="file" id="aArchivo" accept="application/json" hidden>
        </div>
      </div>`;
    const g = $('#aGrilla');
    for (let i = 0; i < 100; i++) {
      const x = datos[i];
      const b = document.createElement('button');
      b.className = `num ${x.e}${sel.has(i) ? ' sel' : ''}`; b.textContent = dos(i);
      b.title = x.nombre || '';
      b.onclick = () => { sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel'); };
      g.appendChild(b);
    }
    caja.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => cambiar(b.dataset.s)));
    $('#aLimpiar').onclick = () => { sel.clear(); vista(); };
    $('#aSalir').onclick = () => { pin = ''; sessionStorage.removeItem('rifa_pin'); cerrar(); };
    $('#aExp').onclick = exportar;
    $('#aImp').onclick = () => $('#aArchivo').click();
    $('#aArchivo').onchange = importar;
    $('#aImagen').onclick = verImagen;
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function cambiar(estado) {
    if (!sel.size) return toast('Selecciona al menos un número');
    try {
      await api('POST', { numeros: [...sel], estado, nombre: $('#aNombre').value.trim() || null, telefono: $('#aTel').value.trim() || null, nota: $('#aNota').value.trim() || null });
      sel.clear(); toast('Actualizado'); await cargar(); window.RIFA_RECARGAR();
    } catch (e) { toast(e.message); }
  }

  function exportar() {
    const blob = new Blob([JSON.stringify({ exportado: new Date().toISOString(), numeros: datos }, null, 2)], { type: 'application/json' });
    descargar(blob, `rifa-respaldo-${new Date().toISOString().slice(0, 10)}.json`);
  }
  async function importar(e) {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!confirm('Esto reemplaza el estado actual de los números con el respaldo. ¿Continuar?')) return;
      await api('POST', { accion: 'importar', numeros: j.numeros });
      toast('Respaldo importado'); await cargar(); window.RIFA_RECARGAR();
    } catch (err) { toast('Archivo inválido'); }
  }
  function descargar(blob, nombre) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- Imagen del estado actual (Canvas, sin librerías) ---------- */
  function dibujar() {
    const W = 1080, H = 1500, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const c = conteos();
    x.fillStyle = '#111'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#e60012'; x.fillRect(0, 0, W, 230);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '900 64px Inter, Arial, sans-serif'; x.fillText('Rifa Nintendo Switch 2', W / 2, 100);
    x.font = '700 38px Inter, Arial, sans-serif'; x.fillText('+ 2 Juegos Físicos', W / 2, 152);
    x.font = '600 28px Inter, Arial, sans-serif'; x.fillText('$40.000 COP  |  Lotería de Boyacá  |  Disponibles: ' + c.disponible, W / 2, 202);
    const col = { disponible: ['#e8f8ef', '#0b6b3c'], apartado: ['#ffd98a', '#7a4d00'], comprado: ['#c8102e', '#ffffff'] };
    const cell = 88, gap = 10, ox = (W - (cell * 10 + gap * 9)) / 2, oy = 270;
    x.font = '800 36px Inter, Arial, sans-serif'; x.textBaseline = 'middle';
    for (let i = 0; i < 100; i++) {
      const f = Math.floor(i / 10), k = i % 10, px = ox + k * (cell + gap), py = oy + f * (cell + gap);
      const [bg, fg] = col[datos[i].e];
      x.fillStyle = bg; rr(x, px, py, cell, cell, 14); x.fill();
      x.fillStyle = fg; x.fillText(dos(i), px + cell / 2, py + cell / 2 + 2);
    }
    const ly = oy + 10 * (cell + gap) + 30;
    x.textAlign = 'left'; x.font = '700 26px Inter, Arial, sans-serif';
    [['disponible', 'Disponible', c.disponible], ['apartado', 'Apartado', c.apartado], ['comprado', 'Comprado', c.comprado]].forEach(([k, t, n], i) => {
      const lx = 80 + i * 330;
      x.fillStyle = col[k][0]; rr(x, lx, ly, 34, 34, 8); x.fill();
      x.fillStyle = '#fff'; x.fillText(`${t} (${n})`, lx + 48, ly + 19);
    });
    x.textAlign = 'center'; x.fillStyle = '#9a9a9a'; x.font = '600 24px Inter, Arial, sans-serif';
    x.fillText('Sorteo: sábado 26 de diciembre de 2026 · Responsable: Felipe Hernández', W / 2, H - 50);
    return cv;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  const aBlob = (cv) => new Promise((ok) => cv.toBlob(ok, 'image/png'));

  function verImagen() {
    const cv = dibujar(); cv.className = 'vista';
    caja.className = 'caja ancha';
    caja.innerHTML = `<h3>Imagen para WhatsApp</h3><div class="admin-barra">
      <button class="btn btn-rojo" id="iDesc">Descargar imagen (.PNG)</button>
      <button class="btn btn-wa" id="iCopia">Copiar imagen</button>
      <button class="btn" id="iVolver" style="background:#eee">Volver</button></div><div id="iBox" style="max-width:420px"></div>`;
    $('#iBox').appendChild(cv);
    $('#iDesc').onclick = async () => descargar(await aBlob(cv), `rifa-estado-${new Date().toISOString().slice(0, 10)}.png`);
    $('#iCopia').onclick = async () => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': aBlob(cv) })]);
        toast('¡Imagen copiada!');
      } catch (e) { toast('Tu navegador no permite copiar: usa Descargar'); }
    };
    $('#iVolver').onclick = vista;
  }
})();
