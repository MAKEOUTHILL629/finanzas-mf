(function () {
  const C = window.RIFA;
  const $ = (s) => document.querySelector(s);
  const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CO');
  const dos = (n) => String(n).padStart(2, '0');

  // Estado compartido (lo usa admin.js)
  const S = (window.RIFA_STATE = { mapa: new Array(100).fill('disponible'), sel: new Set(), filtro: 'todos', cargado: false });

  /* ---------- Precio con el mejor combo (mínimo costo) ---------- */
  function mejorPrecio(n) {
    const dp = [0];
    for (let i = 1; i <= n; i++) {
      dp[i] = Math.min(...C.combos.filter((c) => c.n <= i).map((c) => dp[i - c.n] + c.precio));
    }
    return dp[n];
  }
  window.RIFA_PRECIO = mejorPrecio;

  /* ---------- Cuenta regresiva ---------- */
  function cuenta() {
    const el = $('#cuenta');
    let ms = new Date(C.fechaSorteo) - Date.now();
    if (ms < 0) ms = 0;
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    el.innerHTML = [[d, 'días'], [h, 'horas'], [m, 'min'], [s, 'seg']].map(([v, l]) => `<div><b>${dos(v)}</b><span>${l}</span></div>`).join('');
  }
  cuenta(); setInterval(cuenta, 1000);

  /* ---------- Videos (carga ligera: solo se pide el reproductor al tocar) ---------- */
  document.querySelectorAll('[data-yt]').forEach((box) => {
    const id = box.dataset.yt === 'mk' ? C.videos.marioKart : C.videos.donkeyKong;
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Reproducir tráiler');
    b.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
    b.onclick = () => {
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Tráiler oficial" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    };
    box.appendChild(b);
  });

  /* ---------- Matriz ---------- */
  const FILTROS = [['todos', 'Todos'], ['disponible', 'Disponibles'], ['apartado', 'Apartados'], ['comprado', 'Comprados']];
  const cont = () => ({
    todos: 100,
    disponible: S.mapa.filter((e) => e === 'disponible').length,
    apartado: S.mapa.filter((e) => e === 'apartado').length,
    comprado: S.mapa.filter((e) => e === 'comprado').length,
  });

  function pintar() {
    const c = cont();
    $('#filtros').innerHTML = FILTROS.map(([k, t]) => `<button class="filtro ${S.filtro === k ? 'act' : ''}" data-f="${k}">${t} <em>${c[k]}</em></button>`).join('');
    $('#filtros').querySelectorAll('button').forEach((b) => (b.onclick = () => { S.filtro = b.dataset.f; pintar(); }));
    const g = $('#grilla');
    if (!g.children.length) {
      for (let i = 0; i < 100; i++) {
        const b = document.createElement('button');
        b.className = 'num'; b.dataset.n = i; b.textContent = dos(i);
        b.onclick = () => alternar(i);
        g.appendChild(b);
      }
    }
    [...g.children].forEach((b, i) => {
      const e = S.mapa[i];
      if (e !== 'disponible') S.sel.delete(i);
      b.className = `num ${e}${S.sel.has(i) ? ' sel' : ''}${S.filtro !== 'todos' && S.filtro !== e ? ' oculto' : ''}`;
      b.disabled = e !== 'disponible';
      b.setAttribute('aria-label', `Número ${dos(i)}, ${e}`);
    });
    // progreso
    const pag = c.comprado;
    $('#pPagados').textContent = pag;
    $('#pBarra').style.width = pag + '%';
    $('#pTexto').textContent = pag >= C.quorum ? '¡Meta alcanzada! El sorteo juega' : `Faltan ${C.quorum - pag} para jugar el 26 de dic`;
    resumen();
  }

  function alternar(i) {
    if (S.mapa[i] !== 'disponible') return;
    S.sel.has(i) ? S.sel.delete(i) : S.sel.add(i);
    pintar();
  }

  function resumen() {
    const n = S.sel.size;
    $('#pieSel').classList.toggle('ver', n > 0);
    if (!n) return;
    const lista = [...S.sel].sort((a, b) => a - b);
    const total = mejorPrecio(n);
    $('#selLista').textContent = lista.map(dos).join(', ');
    $('#selTotal').textContent = pesos(total);
    const ah = n * C.precioBase - total;
    $('#selAhorro').textContent = ah > 0 ? `Ahorras ${pesos(ah)} con el combo` : n === 1 ? 'Con 2 números ya ahorras' : '';
  }

  /* ---------- Carga del estado ---------- */
  async function cargar() {
    try {
      const r = await fetch(C.api + '/estado', { cache: 'no-store' });
      if (!r.ok) throw 0;
      const { numeros } = await r.json();
      numeros.forEach((x) => (S.mapa[x.n] = x.e));
      S.cargado = true;
    } catch (e) {
      if (!S.cargado) toast('No se pudo cargar el estado. Reintentando…');
    }
    pintar();
  }
  window.RIFA_RECARGAR = cargar;
  cargar();
  setInterval(() => document.hidden || cargar(), C.refrescarCadaMs);

  /* ---------- Pedido ---------- */
  function toast(t) {
    const el = $('#toast'); el.textContent = t; el.classList.add('ver');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('ver'), 2600);
  }
  window.RIFA_TOAST = toast;

  $('#btnPedir').onclick = () => {
    const n = S.sel.size; if (!n) return;
    const lista = [...S.sel].sort((a, b) => a - b);
    $('#pedResumen').innerHTML = `Números: <b>${lista.map(dos).join(', ')}</b><br>Total a pagar: <b>${pesos(mejorPrecio(n))}</b>`;
    const p = C.pagos, l = [];
    if (p.nequi) l.push('Nequi: ' + p.nequi);
    if (p.daviplata) l.push('Daviplata: ' + p.daviplata);
    if (p.bancolombia) l.push('Banco: ' + p.bancolombia);
    if (p.llave) l.push('Llave Bre-B: ' + p.llave);
    $('#pedPagos').textContent = l.length ? 'Medios de pago → ' + l.join(' · ') : 'Te confirmaremos por WhatsApp los medios de pago (Nequi, Daviplata, transferencia o llave Bre-B).';
    $('#pedError').textContent = '';
    $('#mPedido').classList.add('ver');
    setTimeout(() => $('#pedNombre').focus(), 50);
  };
  $('#pedCancelar').onclick = () => $('#mPedido').classList.remove('ver');
  $('#mPedido').onclick = (e) => e.target.id === 'mPedido' && $('#mPedido').classList.remove('ver');

  $('#pedEnviar').onclick = async () => {
    const nombre = $('#pedNombre').value.trim(), tel = $('#pedTel').value.trim();
    const err = $('#pedError');
    if (nombre.length < 2) { err.textContent = 'Escribe tu nombre.'; return; }
    const lista = [...S.sel].sort((a, b) => a - b);
    const btn = $('#pedEnviar'); btn.disabled = true; err.textContent = '';
    // Abrir la ventana ya (dentro del gesto del usuario) para que el navegador no la bloquee.
    const ventana = window.open('', '_blank');
    try {
      const r = await fetch(C.api + '/apartar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numeros: lista, nombre, telefono: tel }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo apartar');
      const msg = `Hola Felipe, quiero la rifa de la Nintendo Switch 2.\nNombre: ${nombre}\nNúmeros: ${lista.map(dos).join(', ')}\nTotal: ${pesos(mejorPrecio(lista.length))}\nYa los aparté en la página, te envío el comprobante de pago.`;
      const url = `https://wa.me/${C.whatsapp || ''}?text=${encodeURIComponent(msg)}`;
      if (ventana) ventana.location = url; else location.href = url;
      S.sel.clear();
      $('#mPedido').classList.remove('ver');
      toast('¡Números apartados por 24 h!');
      cargar();
    } catch (e) {
      if (ventana) ventana.close();
      err.textContent = e.message;
      cargar();
    } finally { btn.disabled = false; }
  };
})();
