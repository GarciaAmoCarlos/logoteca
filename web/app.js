// Logoteca: catálogo estático generado desde data/logos.json. Sin dependencias.
'use strict';

const REPO = 'GarciaAmoCarlos/logoteca';
const FONDOS = { claro: '#f2f2ef', oscuro: '#111111' };
const ROLES = { medio: 'Medios', plataforma: 'Plataformas', competidor: 'Competidores', anunciante: 'Anunciantes' };
const ROL_SING = { medio: 'Medio', plataforma: 'Plataforma', competidor: 'Competidor', anunciante: 'Anunciante' };
const ESTADOS = { revision: 'En revisión', aprobado: 'Aprobado', sin_fuente: 'Sin logo', pendiente: 'Pendiente' };
const FUENTES = {
  base_carlos: 'Base de Carlos', web_oficial: 'Web oficial', kit_prensa: 'Kit de prensa', wikimedia: 'Wikimedia Commons',
  simple_icons: 'Simple Icons', agregador: 'Agregador', vectorizado: 'Vectorizado',
};
const COLORES = { color: 'Color', negativo: 'Color para oscuro', blanco: 'Blanco', negro: 'Negro' };
const TIPOS = { logo: '', simbolo: 'Símbolo', wordmark: 'Wordmark' };
// Nombre visible de matrices que aún no están en el catálogo.
const MATRICES_EXTERNAS = { rtve: 'RTVE', prisa: 'PRISA', vocento: 'Vocento', telefonica: 'Telefónica', samsung: 'Samsung' };

const $ = (s, el = document) => el.querySelector(s);
const el = (tag, attrs = {}, ...hijos) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) n.append(h);
  return n;
};
const icono = (d) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = d; return s;
};
const IC = {
  izq: '<path d="m15 6-6 6 6 6"/>',
  der: '<path d="m9 6 6 6-6 6"/>',
  copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  bajar: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>',
  externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
const normal = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const compacto = (s) => normal(s).replace(/[^a-z0-9]/g, '');

const estado = {
  marcas: [],
  porId: new Map(),
  q: '',
  filtro: { rol: null, sector: null, estado: null },
  fondo: 'auto',
  colorLibre: '#2f5bea',
  vista: 'mosaico',
};

/* ---------------- Datos ---------------- */
async function cargar() {
  const r = await fetch('data/logos.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('No se pudo leer el manifiesto');
  const marcas = await r.json();
  marcas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
  for (const m of marcas) {
    m._busca = normal([m.nombre, m.id, m.dominio, ...(m.alias || [])].join(' '));
    m._buscaC = compacto([m.nombre, ...(m.alias || [])].join('|'));
    estado.porId.set(m.id, m);
  }
  estado.marcas = marcas;
}

const nombreMatriz = (id) => estado.porId.get(id)?.nombre || MATRICES_EXTERNAS[id] || id;

function nombreVariante(v) {
  const t = TIPOS[v.tipo] ? TIPOS[v.tipo] + ' · ' : '';
  return t + (COLORES[v.color] || v.color);
}

// Diapositivas de una marca: en "auto", cada variante sobre su fondo previsto ("ambos" da dos).
function diapositivas(m, fondo = estado.fondo) {
  const out = [];
  for (const v of m.variantes) {
    if (fondo !== 'auto') out.push({ v, bg: fondo });
    else if (v.fondo === 'ambos') out.push({ v, bg: 'claro' }, { v, bg: 'oscuro' });
    else out.push({ v, bg: v.fondo === 'oscuro' ? 'oscuro' : 'claro' });
  }
  if (fondo === 'auto') out.sort((a, b) => (a.bg === b.bg ? 0 : a.bg === 'claro' ? -1 : 1));
  else {
    // Fondo forzado: primero las versiones pensadas para ese fondo (en color libre, cualquiera vale).
    const encaja = (v) => fondo === 'libre' || v.fondo === 'ambos' || v.fondo === fondo;
    out.sort((a, b) => encaja(b.v) - encaja(a.v));
  }
  return out;
}
const colorFondo = (bg, libre = estado.colorLibre) => (bg === 'libre' ? libre : FONDOS[bg] || FONDOS.claro);
const nombreFondo = (bg) => (bg === 'claro' ? 'fondo claro' : bg === 'oscuro' ? 'fondo oscuro' : 'color libre');

function proporcionTarjeta(m) {
  const p = m.variantes[0]?.proporcion || 1;
  if (p < 0.75) return 0.78;
  if (p < 1.35) return 0.92;
  if (p < 3) return 1.18;
  return 1.42;
}

/* ---------------- Filtros ---------------- */
function coincide(m) {
  const f = estado.filtro;
  if (f.rol && !m.roles.includes(f.rol)) return false;
  if (f.sector && m.sector !== f.sector) return false;
  if (f.estado && m.estado !== f.estado) return false;
  if (estado.q) {
    const q = normal(estado.q).trim();
    const qc = compacto(estado.q);
    if (!m._busca.includes(q) && !(qc && m._buscaC.includes(qc))) return false;
  }
  return true;
}

function pintarChips() {
  const cont = $('#chips');
  cont.textContent = '';
  const cuenta = (fn) => estado.marcas.filter(fn).length;
  const nada = !estado.filtro.rol && !estado.filtro.sector && !estado.filtro.estado;
  const chip = (texto, n, activo, onclick) =>
    el('button', { class: 'chip', type: 'button', 'aria-pressed': String(activo), onclick },
      texto, n != null ? el('span', { class: 'chip__n' }, String(n)) : null);

  cont.append(chip('Todo', estado.marcas.length, nada, () => {
    estado.filtro = { rol: null, sector: null, estado: null }; render();
  }));
  const grupo = (clave, valores, etiqueta) => {
    if (valores.length < 2 && clave !== 'rol') return;
    cont.append(el('span', { class: 'chip-sep', 'aria-hidden': 'true' }));
    for (const v of valores) {
      const activo = estado.filtro[clave] === v;
      cont.append(chip(etiqueta(v), cuenta((m) => (clave === 'rol' ? m.roles.includes(v) : m[clave] === v)), activo, () => {
        estado.filtro[clave] = activo ? null : v; render();
      }));
    }
  };
  const roles = Object.keys(ROLES).filter((r) => estado.marcas.some((m) => m.roles.includes(r)));
  const sectores = [...new Set(estado.marcas.map((m) => m.sector).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const estados = Object.keys(ESTADOS).filter((e) => estado.marcas.some((m) => m.estado === e));
  grupo('rol', roles, (r) => ROLES[r]);
  grupo('estado', estados, (e) => ESTADOS[e]);
  grupo('sector', sectores, (s) => s);
}

/* ---------------- Tarjetas ---------------- */
function tarjeta(m) {
  const diapos = diapositivas(m);
  const art = el('article', { class: 'tarjeta', 'data-id': m.id });
  const escenario = el('div', { class: 'tarjeta__escenario', style: `--ar:${proporcionTarjeta(m)}` });
  const pista = el('div', { class: 'tarjeta__pista', tabindex: '-1' });
  const alta = (m.variantes[0]?.proporcion || 1) < 1;

  if (!diapos.length) {
    pista.append(el('div', { class: 'diapo diapo--sin' },
      el('div', {}, el('strong', {}, 'Sin logo todavía'), 'Falta un original vectorial de la marca.')));
  }
  diapos.forEach((d, i) => {
    pista.append(el('div', {
      class: 'diapo' + (alta ? ' diapo--alta' : ''), style: `--bg:${colorFondo(d.bg)}`,
      role: 'group', 'aria-roledescription': 'versión', 'aria-label': `${i + 1} de ${diapos.length}: ${nombreVariante(d.v)}, ${nombreFondo(d.bg)}`,
    }, el('img', { src: d.v.fichero, alt: `${m.nombre}, ${nombreVariante(d.v).toLowerCase()}`, loading: 'lazy', decoding: 'async', draggable: 'false' })));
  });
  escenario.append(pista);

  const capa = el('div', { class: 'capa' });
  const etiqueta = el('span', { class: 'etiqueta' });
  const puntos = el('div', { class: 'puntos' });
  let idx = 0;
  const ir = (i, suave = true) => {
    idx = Math.max(0, Math.min(diapos.length - 1, i));
    pista.scrollTo({ left: idx * pista.clientWidth, behavior: suave ? 'smooth' : 'auto' });
    actualizar();
  };
  const izq = el('button', { class: 'flecha flecha--izq', type: 'button', 'aria-label': 'Versión anterior', onclick: (e) => { e.stopPropagation(); ir(idx - 1); } }, icono(IC.izq));
  const der = el('button', { class: 'flecha flecha--der', type: 'button', 'aria-label': 'Versión siguiente', onclick: (e) => { e.stopPropagation(); ir(idx + 1); } }, icono(IC.der));
  const actual = () => diapos[idx];
  function actualizar() {
    const d = actual();
    if (d) {
      etiqueta.textContent = `${nombreVariante(d.v)} · ${d.v.origen === 'derivada' ? 'derivada' : 'oficial'}`;
      etiqueta.classList.toggle('etiqueta--derivada', d.v.origen === 'derivada');
    }
    izq.disabled = idx === 0;
    der.disabled = idx >= diapos.length - 1;
    [...puntos.children].forEach((p, i) => p.setAttribute('aria-current', String(i === idx)));
  }

  if (diapos.length) {
    capa.append(etiqueta);
    if (diapos.length > 1) capa.append(izq, der);
    capa.append(el('div', { class: 'acciones' },
      el('button', { class: 'pildora', type: 'button', title: 'Copiar el SVG al portapapeles', onclick: (e) => { e.stopPropagation(); copiarSVG(actual().v); } }, icono(IC.copiar), el('span', {}, 'Copiar')),
      el('button', { class: 'pildora', type: 'button', title: 'Descargar PNG (fondo transparente)', onclick: (e) => { e.stopPropagation(); descargarPNG(actual().v); } }, el('span', {}, 'PNG')),
      el('button', { class: 'pildora pildora--oscura', type: 'button', title: 'Descargar SVG', onclick: (e) => { e.stopPropagation(); descargarSVG(actual().v); } }, icono(IC.bajar), el('span', {}, 'SVG')),
    ));
    if (diapos.length > 1) {
      diapos.forEach((d, i) => puntos.append(el('button', {
        class: 'punto', type: 'button', 'aria-label': `Ver ${nombreVariante(d.v).toLowerCase()} sobre ${nombreFondo(d.bg)}`,
        onclick: () => ir(i),
      })));
    }
  }
  escenario.append(capa);

  // Deslizar con el dedo (scroll nativo con imán) actualiza el punto activo.
  let t;
  pista.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const i = Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
      if (i !== idx) { idx = i; actualizar(); }
    }, 60);
  }, { passive: true });

  escenario.addEventListener('click', () => abrirFicha(m, actual()));
  art.addEventListener('keydown', (e) => {
    if (e.target.closest('input')) return;
    if (e.key === 'ArrowRight') { ir(idx + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { ir(idx - 1); e.preventDefault(); }
  });

  const meta = [m.sector, m.matriz ? nombreMatriz(m.matriz) : null].filter(Boolean).join(' · ');
  art.append(
    escenario,
    puntos,
    el('div', { class: 'tarjeta__pie' },
      el('div', { class: 'tarjeta__textos' },
        el('h3', { class: 'tarjeta__nombre' },
          el('a', { href: `#${m.id}`, style: 'color:inherit;text-decoration:none', onclick: (e) => { e.preventDefault(); abrirFicha(m, actual()); } }, m.nombre)),
        el('p', { class: 'tarjeta__meta', title: meta }, meta || ROL_SING[m.roles[0]] || '')),
      m.estado !== 'revision' ? el('span', { class: `estado estado--${m.estado}` }, ESTADOS[m.estado] || m.estado) : null),
  );
  actualizar();
  return art;
}

function render() {
  pintarChips();
  const cat = $('#catalogo');
  cat.textContent = '';
  const visibles = estado.marcas.filter(coincide);
  const nVar = visibles.reduce((s, m) => s + m.variantes.length, 0);
  $('#resumen').textContent = `${visibles.length} ${visibles.length === 1 ? 'marca' : 'marcas'} · ${nVar} ${nVar === 1 ? 'versión' : 'versiones'}`;
  $('#vacio').hidden = visibles.length > 0;
  $('#vacio-q').textContent = estado.q || 'estos filtros';

  if (estado.vista === 'grupos') {
    const grupos = new Map();
    for (const m of visibles) {
      const esMadre = estado.marcas.some((x) => x.matriz === m.id);
      const clave = m.matriz || (esMadre ? m.id : '_');
      if (!grupos.has(clave)) grupos.set(clave, []);
      grupos.get(clave).push(m);
    }
    const orden = [...grupos.entries()].sort((a, b) =>
      (a[0] === '_') - (b[0] === '_') || b[1].length - a[1].length || nombreMatriz(a[0]).localeCompare(nombreMatriz(b[0]), 'es'));
    for (const [clave, lista] of orden) {
      lista.sort((a, b) => (b.id === clave) - (a.id === clave));
      const mos = el('div', { class: 'mosaico' }, lista.map(tarjeta));
      cat.append(el('section', { class: 'grupo' },
        el('div', { class: 'grupo__cab' },
          el('h2', {}, clave === '_' ? 'Marcas independientes' : nombreMatriz(clave)),
          el('span', {}, `${lista.length} ${lista.length === 1 ? 'marca' : 'marcas'}`)),
        mos));
    }
  } else {
    cat.append(el('div', { class: 'mosaico' }, visibles.map(tarjeta)));
  }
}

/* ---------------- Acciones ---------------- */
const nombreFichero = (v) => v.fichero.split('/').pop();
const cacheSVG = new Map();
async function textoSVG(v) {
  if (!cacheSVG.has(v.fichero)) {
    const r = await fetch(v.fichero);
    if (!r.ok) throw new Error('No se pudo leer el SVG');
    cacheSVG.set(v.fichero, await r.text());
  }
  return cacheSVG.get(v.fichero);
}

async function copiarSVG(v) {
  try {
    const txt = await textoSVG(v);
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(txt);
    else {
      const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = txt;
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    avisar('SVG copiado');
  } catch {
    avisar('No se pudo copiar. Prueba a descargarlo');
  }
}

function descargar(href, nombre) {
  const a = el('a', { href, download: nombre });
  document.body.append(a); a.click(); a.remove();
}
function descargarSVG(v) { descargar(v.fichero, nombreFichero(v)); avisar('Descargando SVG'); }

// PNG transparente a partir del SVG, en el navegador: 1000 px de alto (o 2400 de ancho si es muy apaisado).
async function descargarPNG(v) {
  try {
    const txt = await textoSVG(v);
    const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    const svg = doc.documentElement;
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    const p = vb.length === 4 && vb[3] ? vb[2] / vb[3] : v.proporcion || 1;
    let h = 1000, w = Math.round(h * p);
    if (w > 2400) { w = 2400; h = Math.round(w / p); }
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
    const img = new Image();
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; });
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    const purl = URL.createObjectURL(blob);
    descargar(purl, nombreFichero(v).replace(/\.svg$/, '.png'));
    setTimeout(() => URL.revokeObjectURL(purl), 4000);
    avisar(`Descargando PNG (${w}×${h})`);
  } catch {
    avisar('No se pudo generar el PNG');
  }
}

let avisoT;
function avisar(txt) {
  const a = $('#aviso');
  a.textContent = txt; a.classList.add('visible');
  clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('visible'), 1800);
}

/* ---------------- Ficha ---------------- */
const ficha = { m: null, idx: 0, fondo: 'auto', color: '#2f5bea' };

function abrirFicha(m, inicial) {
  ficha.m = m;
  ficha.fondo = estado.fondo === 'libre' ? 'libre' : estado.fondo;
  ficha.color = estado.colorLibre;
  const ds = diapositivas(m, ficha.fondo);
  ficha.idx = inicial ? Math.max(0, ds.findIndex((d) => d.v === inicial.v && (ficha.fondo !== 'auto' || d.bg === inicial.bg))) : 0;
  pintarFicha();
  const dlg = $('#ficha');
  if (!dlg.open) dlg.showModal();
  if (location.hash !== `#${m.id}`) history.replaceState(null, '', `#${m.id}`);
}

function pintarFicha() {
  const m = ficha.m;
  const ds = diapositivas(m, ficha.fondo);
  ficha.idx = Math.min(ficha.idx, Math.max(0, ds.length - 1));
  const d = ds[ficha.idx];

  // Escenario
  const esc = $('#ficha-escenario');
  esc.textContent = '';
  esc.style.setProperty('--bg', d ? colorFondo(d.bg, ficha.color) : FONDOS.claro);
  if (!d) {
    esc.append(el('div', { class: 'diapo diapo--sin', style: 'width:100%;height:100%' },
      el('div', {}, el('strong', {}, 'Sin logo todavía'), 'Falta un original vectorial de la marca.')));
  } else {
    esc.append(el('img', { src: d.v.fichero, alt: `${m.nombre}, ${nombreVariante(d.v).toLowerCase()}` }));
    esc.append(el('span', { class: 'etiqueta' + (d.v.origen === 'derivada' ? ' etiqueta--derivada' : '') },
      `${nombreVariante(d.v)} · ${nombreFondo(d.bg)}`));
    if (ds.length > 1) {
      esc.append(
        el('button', { class: 'flecha flecha--izq', type: 'button', 'aria-label': 'Versión anterior', disabled: ficha.idx === 0, onclick: () => { ficha.idx--; pintarFicha(); } }, icono(IC.izq)),
        el('button', { class: 'flecha flecha--der', type: 'button', 'aria-label': 'Versión siguiente', disabled: ficha.idx >= ds.length - 1, onclick: () => { ficha.idx++; pintarFicha(); } }, icono(IC.der)),
        el('div', { class: 'puntos' }, ds.map((x, i) => el('button', {
          class: 'punto', type: 'button', 'aria-current': String(i === ficha.idx),
          'aria-label': `Ver ${nombreVariante(x.v).toLowerCase()} sobre ${nombreFondo(x.bg)}`,
          onclick: () => { ficha.idx = i; pintarFicha(); },
        }))));
    }
  }

  // Cabecera y datos
  $('#ficha-sup').textContent = [m.roles.map((r) => ROL_SING[r]).join(', '), m.sector].filter(Boolean).join(' · ');
  $('#ficha-nombre').textContent = m.nombre;
  const datos = $('#ficha-datos');
  datos.textContent = '';
  const fila = (dt, dd) => dd && datos.append(el('dt', {}, dt), el('dd', {}, dd));
  fila('Estado', el('span', { class: `estado estado--${m.estado}` }, ESTADOS[m.estado] || m.estado));
  if (m.dominio) fila('Web', el('a', { href: `https://${m.dominio}`, target: '_blank', rel: 'noopener noreferrer' }, m.dominio));
  if (m.matriz) {
    const madre = estado.porId.get(m.matriz);
    fila('Grupo', madre
      ? el('button', { class: 'enlace-boton', type: 'button', onclick: () => abrirFicha(madre) }, madre.nombre)
      : nombreMatriz(m.matriz));
  }
  const hijas = estado.marcas.filter((x) => x.matriz === m.id);
  if (hijas.length) {
    const dd = el('span', {});
    hijas.forEach((h, i) => { if (i) dd.append(', '); dd.append(el('button', { class: 'enlace-boton', type: 'button', onclick: () => abrirFicha(h) }, h.nombre)); });
    fila('Submarcas', dd);
  }
  if (m.alias?.length) fila('También', m.alias.join(', '));
  if (m.actualizado) fila('Revisado', new Date(m.actualizado + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }));

  // Selector de fondo de la ficha
  for (const b of $('#ficha-fondos').querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.fondo === ficha.fondo));
  $('#ficha-color').closest('.segmento__color').classList.toggle('activo', ficha.fondo === 'libre');

  // Variantes
  const ul = $('#ficha-variantes');
  ul.textContent = '';
  if (!m.variantes.length) ul.append(el('li', { class: 'variante__meta' }, 'Ninguna todavía.'));
  for (const v of m.variantes) {
    const bg = ficha.fondo === 'auto' ? (v.fondo === 'oscuro' ? 'oscuro' : 'claro') : ficha.fondo;
    const fuente = FUENTES[v.fuente] || v.fuente;
    const meta = el('div', { class: 'variante__meta' },
      v.origen === 'derivada' ? 'Derivada (cambio de color de la oficial)' : 'Oficial', ' · ',
      v.fuente_url ? el('a', { href: v.fuente_url, target: '_blank', rel: 'noopener noreferrer' }, fuente) : fuente,
      ' · para ', v.fondo === 'ambos' ? 'los dos fondos' : `fondo ${v.fondo}`,
      v.bytes ? ' · ' : '', v.bytes ? el('span', { class: 'nw' }, `${(v.bytes / 1024).toFixed(1).replace('.', ',')} KB`) : null);
    const seleccionar = () => {
      const i = diapositivas(m, ficha.fondo).findIndex((x) => x.v === v);
      if (i >= 0) { ficha.idx = i; pintarFicha(); }
    };
    const li = el('li', { class: 'variante', 'aria-current': String(d?.v === v) },
      el('button', { class: 'variante__mini', type: 'button', style: `--bg:${colorFondo(bg, ficha.color)}`, 'aria-label': `Ver ${nombreVariante(v).toLowerCase()}`, onclick: seleccionar },
        el('img', { src: v.fichero, alt: '' })),
      el('div', {},
        el('div', { class: 'variante__titulo' }, nombreVariante(v)),
        meta,
        el('div', { class: 'variante__botones' },
          el('button', { class: 'mini-boton', type: 'button', onclick: () => copiarSVG(v) }, icono(IC.copiar), 'Copiar SVG'),
          el('button', { class: 'mini-boton', type: 'button', onclick: () => descargarSVG(v) }, icono(IC.bajar), 'SVG'),
          el('button', { class: 'mini-boton', type: 'button', onclick: () => descargarPNG(v) }, icono(IC.bajar), 'PNG')),
        // Revisión: la variante junto a su original de inbox/
        m.estado !== 'aprobado' && v.original?.toLowerCase().endsWith('.svg') && !v.derivada_de
          ? el('div', { class: 'revision' },
            el('figure', {}, el('div', { style: `background:${colorFondo(bg, ficha.color)}` }, el('img', { src: v.fichero, alt: 'Variante normalizada', loading: 'lazy' })), el('figcaption', {}, 'En el catálogo')),
            el('figure', {}, el('div', { style: `background:${colorFondo(bg, ficha.color)}` }, el('img', { src: v.original, alt: 'Original sin tocar', loading: 'lazy' })), el('figcaption', {}, 'Original recibido')))
          : null));
    ul.append(li);
  }

  const notas = $('#ficha-notas');
  notas.textContent = '';
  if (m.notas) notas.append(el('strong', {}, 'Notas'), m.notas);
}

/* ---------------- Pedir un logo ---------------- */
function abrirPedido(marca = '') {
  const f = $('#pedido-form');
  f.reset();
  f.marca.value = marca;
  $('#pedido').showModal();
  (marca ? f.web : f.marca).focus();
}
function enviarPedido(e) {
  e.preventDefault();
  const f = e.target;
  const marca = f.marca.value.trim();
  if (!marca) { f.marca.focus(); return; }
  const web = f.web.value.trim();
  const fondo = f.fondo.value;
  const uso = f.uso.value.trim();
  const cuerpo = [
    `**Marca:** ${marca}`,
    `**Web:** ${web || '(no indicada)'}`,
    `**Fondo:** ${fondo === 'ambos' ? 'claro y oscuro' : fondo}`,
    `**Para qué:** ${uso || '(no indicado)'}`,
    '',
    '_Petición creada desde la web de la Logoteca._',
  ].join('\n');
  const url = `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ title: `Pedir logo: ${marca}`, labels: 'peticion', body: cuerpo });
  window.open(url, '_blank', 'noopener');
  $('#pedido').close();
  avisar('Petición abierta en GitHub');
}

/* ---------------- Arranque ---------------- */
function marcarSegmento(cont, attr, valor) {
  for (const b of cont.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset[attr] === valor));
}

function enlazar() {
  const q = $('#q');
  let tq;
  q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { estado.q = q.value; render(); }, 80); });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.target.closest('input, textarea') && !document.querySelector('dialog[open]')) { e.preventDefault(); q.focus(); }
  });

  $('#fondos').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    estado.fondo = b.dataset.fondo; marcarSegmento($('#fondos'), 'fondo', estado.fondo);
    $('#color-libre').closest('.segmento__color').classList.remove('activo');
    render();
  });
  const libre = $('#color-libre');
  const usarLibre = () => {
    estado.fondo = 'libre'; estado.colorLibre = libre.value;
    marcarSegmento($('#fondos'), 'fondo', 'libre');
    libre.closest('.segmento__color').classList.add('activo');
    render();
  };
  libre.addEventListener('input', usarLibre);
  libre.addEventListener('click', () => { if (estado.fondo !== 'libre') usarLibre(); });

  $('#vistas').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    estado.vista = b.dataset.vista; marcarSegmento($('#vistas'), 'vista', estado.vista); render();
  });

  $('#ficha-fondos').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    ficha.fondo = b.dataset.fondo; ficha.idx = 0; pintarFicha();
  });
  const fcolor = $('#ficha-color');
  const fichaLibre = () => { ficha.fondo = 'libre'; ficha.color = fcolor.value; pintarFicha(); };
  fcolor.addEventListener('input', fichaLibre);
  fcolor.addEventListener('click', () => { if (ficha.fondo !== 'libre') fichaLibre(); });

  for (const dlg of document.querySelectorAll('dialog')) {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('[data-cerrar]')) dlg.close();
    });
  }
  $('#ficha').addEventListener('close', () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); });
  $('#ficha').addEventListener('keydown', (e) => {
    if (e.target.closest('input')) return;
    const n = diapositivas(ficha.m, ficha.fondo).length;
    if (e.key === 'ArrowRight' && ficha.idx < n - 1) { ficha.idx++; pintarFicha(); }
    if (e.key === 'ArrowLeft' && ficha.idx > 0) { ficha.idx--; pintarFicha(); }
  });

  $('#pedir').addEventListener('click', () => abrirPedido());
  $('#pedir-vacio').addEventListener('click', () => abrirPedido(estado.q.trim()));
  $('#pedido-form').addEventListener('submit', enviarPedido);

  const desdeHash = () => {
    const m = estado.porId.get(decodeURIComponent(location.hash.slice(1)));
    if (m) abrirFicha(m);
  };
  window.addEventListener('hashchange', desdeHash);
  desdeHash();
}

cargar()
  .then(() => { render(); enlazar(); })
  .catch(() => {
    $('#catalogo').append(el('p', { class: 'vacio' }, 'No se pudo cargar el catálogo. Recarga la página.'));
  });
