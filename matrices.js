// ═══════════════════════════════════════════════════════
// MATRICES · el explorador completo, en un solo archivo
// ═══════════════════════════════════════════════════════
// Lo usan dos páginas: el tablero, donde Matrices es una pestaña, y
// matrices.html, la página que se comparte con quien solo consulta las
// matrices. Por eso el marcado también vive aquí y no en cada HTML: así
// no hay dos copias que se puedan desfasar. Las dos páginas solo ponen un
// <div id="mx-root"></div> donde quieren el explorador.
//
// Necesita comun.js cargado antes, y Papa Parse, Chart.js y jsPDF.

const MX_MARCADO = `
  <section class="panel">
    <div class="sec-head" id="mx-anchor">
      <div>
        <div class="sec-title">Matrices</div>
        <div class="sec-sub">Inventarios de transferencia primaria · consulta por unidad, área, serie y expediente</div>
      </div>
      <!-- A la derecha del encabezado: qué matriz se está viendo y, solo en
           el tablero, el botón que abre esta misma consulta como página
           aparte para compartirla. En matrices.html el botón sobra --ya se
           está ahí-- y se queda oculto. -->
      <div class="mx-head-side">
        <div id="mx-head-right" style="font-size:11px;color:var(--ink-muted)"></div>
        <button class="mx-btn relieve" id="mx-compartir" hidden
          title="Abre Matrices como página aparte, sin el resto del tablero: esa es la dirección que puedes compartir">Compartir matrices ↗</button>
      </div>
    </div>

    <!-- Selector de año -->
    <div id="mx-picker"></div>

    <!-- Selector de apartado dentro del año -->
    <div id="mx-sections" style="display:none"></div>

    <!-- Explorador -->
    <div id="mx-explorer" style="display:none">
      <div class="mx-toolbar">
        <input class="search-box" id="mx-q" type="text" placeholder="Filtra al escribir…" title="Busca en nombre del expediente, descripción y código de clasificación">
        <select class="mx-select" id="mx-f-1"></select>
        <select class="mx-select" id="mx-f-2"></select>
        <select class="mx-select" id="mx-f-3"></select>
        <select class="mx-select" id="mx-f-4"></select>
        <div class="mx-actions">
          <button class="mx-btn" id="mx-clear">Limpiar</button>
          <button class="mx-btn relieve" id="mx-pdf">Gráfica PDF</button>
          <button class="mx-btn relieve" id="mx-export">Exportar CSV</button>
        </div>
      </div>

      <div class="mx-kpis" id="mx-kpis"></div>
      <div class="mx-crumbs" id="mx-crumbs"></div>
      <div class="mx-nav">
        <button class="mx-btn relieve" id="mx-chart-toggle">Ver en gráfica</button>
        <button class="mx-btn relieve" id="mx-back">← Volver</button>
      </div>
      <div id="mx-chart" style="display:none"></div>
      <div id="mx-body"></div>
    </div>
  </section>
`;

// El marcado se monta en cuanto carga el archivo; por eso este <script> va
// al final del <body>, cuando el hueco ya existe.
const mxRoot = document.getElementById('mx-root');
if (mxRoot) mxRoot.innerHTML = MX_MARCADO;

// ═══════════════════════════════════════════════════════
// MATRICES · explorador de inventarios de transferencia
// ═══════════════════════════════════════════════════════

// Cada matriz vive en su propio archivo de Drive y se lee en vivo: lo que se
// actualice allá se refleja aquí sin tocar código. Un apartado por año; para
// sumar otro basta agregarle aquí su archivo. Dos formas de apuntar a la hoja:
//   · id + gid  → hoja compartida con enlace (se lee por gviz)
//   · url       → hoja publicada en la web como CSV (Archivo ▸ Publicar)
const MATRICES = {
  ua: {
    '2025': {
      id:'1HZprwUy8cdIW-HCHEh60jKWi0Z0cAili',
      gid:'1061379097',
      sub:'Transferencias primarias 01/2025 a 20/2025',
      alias:{}
    },
    '2026': {
      id:'1rNGrOxb9-c1lmqYB08GExo-lJPQbqIWM',
      gid:'2033290808',
      sub:'Transferencias primarias 01/2026 a 47/2026',
      // Reorganización 2026: las Direcciones Generales pasaron a Unidades y la
      // matriz conserva ambos nombres. Se unifican para que el árbol no muestre
      // la misma área dos veces. Borra una línea si prefieres verlas separadas.
      alias:{
        'DIRECCION GENERAL DE ECONOMIA INFORMACION Y REGULACION FERROVIARIA':'UNIDAD DE ECONOMÍA, INFORMACIÓN Y REGULACIÓN FERROVIARIA',
        'UNIDAD GENERAL DE ECONOMIA INFORMACION Y REGULACION FERROVIARIA'   :'UNIDAD DE ECONOMÍA, INFORMACIÓN Y REGULACIÓN FERROVIARIA',
        'DIRECCION GENERAL DE ASUNTOS JURIDICOS'                            :'UNIDAD DE ASUNTOS JURÍDICOS'
      }
    }
  },
  contratos: {
    '2022': {
      url:'https://docs.google.com/spreadsheets/d/e/2PACX-1vQY3v7UpTqrvQerShcbsIPZrJX2aWodBZqXoTOujG7ApRQws0r9UM3RgUz9YNdbwA/pub?gid=1217328851&single=true&output=csv',
      alias:{}
    },
    '2023': {
      url:'https://docs.google.com/spreadsheets/d/e/2PACX-1vQL4ez9T2AcU97zY4GWIO14ZFhQQjBArJwbJA7sN7YNnVvAeGcV9YHbWUdJgGwUmQ/pub?gid=227936418&single=true&output=csv',
      alias:{}
    },
    '2024': {
      url:'https://docs.google.com/spreadsheets/d/e/2PACX-1vQoU3An1GMiv7jvDAxl8l8b9dIyHFGZ3OF7mooAr2Ej5dNZUvP51wjaYsulFIP6yA/pub?gid=1502975281&single=true&output=csv',
      alias:{}
    },
    '2025': {
      url:'https://docs.google.com/spreadsheets/d/e/2PACX-1vSmM9IvkIr-e6Sh_x9gxxpeY9vkq7rEFyk2EE-faOFDS3rGUEVHm_cw8Gfvj4rSrg/pub?gid=38026936&single=true&output=csv',
      alias:{}
    },
    '2026': {
      url:'https://docs.google.com/spreadsheets/d/e/2PACX-1vTG2kaXFisNLMzB5LI6iwQ9hNKyHIVCbwtRP6zccmGXJ2VObC6FSJnsm7Ez_UFhWQ/pub?gid=1674102023&single=true&output=csv',
      // Misma reorganización que arriba: la matriz de contratos trae las dos
      // formas de nombrar a Construcción. Borra la línea para verlas aparte.
      alias:{
        'DIRECCION GENERAL DE CONSTRUCCION':'UNIDAD DE CONSTRUCCIÓN'
      }
    }
  }
};

// Años con matriz, en el orden en que se muestran. 2022, 2023 y 2024 abren
// la lista: por ahora solo traen el apartado de contratos --sus unidades
// administrativas llegarán después y basta con sumarlas arriba, en
// MATRICES.ua.
const MX_ANIOS = ['2022', '2023', '2024', '2025', '2026'];

// Apartados de cada año. Un año no abre el explorador de golpe: primero se
// elige de qué tipo de transferencia primaria se quiere ver el inventario.
// Cada apartado baja por sus propios niveles y ofrece sus propios filtros.
// Contratos se divide por contratista, no por direcciones: lo que se busca en
// esa matriz es de qué contratista es el expediente, así que el primer reparto
// son los contratistas y de ahí se baja a sus transferencias. La unidad, el
// área y la serie siguen a la mano como filtros y en la ficha de cada
// expediente; como escalones no servían: la serie es casi siempre "CONTROL DE
// CONTRATOS" y las direcciones son dos o tres para toda la matriz.
// El resto de la interfaz es idéntico en los dos apartados.
const MX_SECCIONES = {
  ua: {
    kicker:'Transferencias primarias de las',
    titulo:'Unidades administrativas',
    corto:'Unidades administrativas',
    niveles:[
      {key:'ua',    label:'Unidad Administrativa'},
      {key:'area',  label:'Área Generadora'},
      {key:'serie', label:'Serie Documental'},
      {key:'tp',    label:'Transferencia'}
    ],
    filtros:[
      ['ua',    'Todas las unidades'],
      ['area',  'Todas las áreas'],
      ['serie', 'Todas las series'],
      ['valor', 'Todos los valores']
    ]
  },
  contratos: {
    kicker:'Transferencias primarias de',
    titulo:'Contratos',
    corto:'Contratos',
    subBase:'Transferencias primarias de contratos',
    niveles:[
      {key:'contratista', label:'Contratista'},
      {key:'tp',          label:'Transferencia'}
    ],
    filtros:[
      ['ua',          'Todas las unidades'],
      ['area',        'Todas las áreas'],
      ['contratista', 'Todos los contratistas'],
      ['serie',       'Todas las series']
    ]
  }
};

// Niveles del apartado abierto (o de uno en concreto, para las tarjetas).
function mxNiveles(section){
  return (MX_SECCIONES[section || mxState.section] || MX_SECCIONES.ua).niveles;
}

// Clave canónica: ignora acentos, mayúsculas, comas y espacios dobles, de modo
// que "VERIFICACIÓN SUPERVISIÓN" y "VERIFICACIÓN, SUPERVISIÓN" sean la misma rama.
const mxKey = s => String(s||'').toUpperCase().normalize('NFD')
  .replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9]+/g,' ').trim();

const mxState = { year:null, section:null, rows:[], path:[], q:'', filters:{},
                  limit:60, detail:null, conFolios:true };
const mxCache = {};
const MX_PAGE = 60;
// Una matriz por apartado y año: la clave de caché las distingue.
const mxCK = (section, year) => section + '|' + year;
const mxRows = (section, year) => mxCache[mxCK(section, year)] || [];
// Hay matrices que no llevan folios (la de contratos no los registra). Donde
// se mostraría un cero que no significa "ninguno" va un guión.
const mxTieneFolios = rows => rows.some(r=>r.folios > 0);

function mxParse(raw, section, year){
  const hdr = (raw[0]||[]).map(h=>String(h||'').trim());
  const col = name => hdr.findIndex(h => mxKey(h).startsWith(mxKey(name)));
  const C = {
    sec:col('No. Sec'), tp:col('No. de Transferencia'), ua:col('Unidad Administrativa'),
    // Solo la matriz de contratos trae esta columna; en las demás queda vacía.
    contratista:col('Contratista'),
    area:col('Área Generadora'), seccion:col('Clave y nombre de la sección'),
    serie:col('Clave y Nombre de la Serie'),
    plazoT:col('Plazo de conservación archivo de trámite'),
    plazoC:col('Plazo de conservación archivo de concentración'),
    valor:col('Valor Documental'), totalCajas:col('Total de cajas'),
    expedientes:col('Expedientes'), caja:col('No. de caja'),
    codigo:col('Código de clasificación'), nombre:col('Nombre del expediente'),
    desc:col('Descripción'), fini:col('Fecha de inicio'), fcierre:col('Fecha de cierre'),
    original:col('Original'), copia:col('Copia'), folios:col('Folios')
  };
  const alias = MATRICES[section][year].alias || {};
  const g = (r,i) => i<0 ? '' : String(r[i]??'').trim();
  const canon = v => alias[mxKey(v)] || v;
  const out = [];
  for (let i=1;i<raw.length;i++){
    const r = raw[i];
    if (!r || !r.some(c=>String(c||'').trim()!=='')) continue;
    const o = {
      section, year, i:out.length,
      sec:g(r,C.sec), tp:g(r,C.tp), ua:canon(g(r,C.ua)), area:g(r,C.area),
      contratista:g(r,C.contratista),
      seccion:g(r,C.seccion), serie:g(r,C.serie), plazoT:g(r,C.plazoT), plazoC:g(r,C.plazoC),
      valor:g(r,C.valor), totalCajas:g(r,C.totalCajas), expedientes:g(r,C.expedientes),
      caja:g(r,C.caja), codigo:g(r,C.codigo), nombre:g(r,C.nombre), desc:g(r,C.desc),
      fini:g(r,C.fini), fcierre:g(r,C.fcierre), original:g(r,C.original),
      copia:g(r,C.copia), folios:toNum(g(r,C.folios))
    };
    o.hay = (o.nombre+' '+o.desc+' '+o.codigo+' '+o.tp+' '+o.caja+' '+o.serie+
             ' '+o.ua+' '+o.area+' '+o.contratista).toLowerCase();
    out.push(o);
  }
  return out;
}

// Las cajas y las transferencias se cuentan sin repetir. La numeración se
// reinicia en cada matriz --hay una 01/2025 de unidades y otra 01/2025 de
// contratos--, así que la clave lleva de qué matriz viene: de lo contrario,
// al sumar un año entero, dos transferencias distintas contarían como una.
function mxTotals(rows){
  const cajas = new Set(), tps = new Set();
  let folios = 0;
  for (const r of rows){
    const de = r.section + '|' + r.year + '|';
    if (r.caja) cajas.add(de+r.tp+'|'+r.caja);
    if (r.tp) tps.add(de+r.tp);
    folios += r.folios;
  }
  return { exp:rows.length, cajas:cajas.size, tps:tps.size, folios };
}

// Leyenda de una matriz: la que traiga escrita o, si no, el rango real de
// transferencias que hay cargado, para que no se quede corta al crecer.
function mxSub(section, year){
  const cfg = (MATRICES[section] || {})[year] || {};
  if (cfg.sub) return cfg.sub;
  const base = MX_SECCIONES[section].subBase || 'Transferencias primarias';
  const nums = mxRows(section, year).map(r=>r.tp).filter(Boolean);
  if (!nums.length) return base;
  const n = t => parseInt(String(t), 10) || 0;
  const orden = [...new Set(nums)].sort((a,b)=> n(a)-n(b));
  return base + ' ' + orden[0] + ' a ' + orden[orden.length-1];
}

// Filas que pasan la ruta del árbol + filtros + búsqueda.
function mxFiltered(){
  const q = mxState.q.trim().toLowerCase();
  const f = mxState.filters;
  const niveles = mxNiveles();
  return mxState.rows.filter(r=>{
    for (let i=0;i<mxState.path.length;i++){
      if (mxKey(r[niveles[i].key]) !== mxState.path[i].key) return false;
    }
    for (const k in f){ if (f[k] && mxKey(r[k]) !== f[k]) return false; }
    if (q && !r.hay.includes(q)) return false;
    return true;
  });
}

const mxEsc = s => String(s??'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// View Transitions: envuelve un cambio de nivel para que el navegador cruce
// el estado anterior con el nuevo en vez de reemplazarlo de golpe. Solo para
// navegación del árbol, no para cada tecla del buscador. Si el navegador no
// la soporta, o el usuario pidió menos movimiento, corre el cambio directo.
function conTransicion(cambio, alTerminar){
  const fin = () => { if (alTerminar) alTerminar(); };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { cambio(); fin(); return; }
  const t = document.startViewTransition(cambio);
  t.finished.then(fin, fin);
  // Si el usuario hace clic rápido, la transición en curso se cancela y sus
  // promesas rechazan. Es el comportamiento esperado, no un error: se silencia
  // para que no llene la consola de AbortError.
  t.ready.catch(()=>{});
  t.finished.catch(()=>{});
  t.updateCallbackDone.catch(()=>{});
}

// Encuadre único de Matrices: cada vez que la pantalla cambia --entrar a un
// apartado, bajar a un grupo, abrir una ficha, filtrar, volver-- la página se
// coloca en el borde superior de la palabra “Matrices”, pegada a las barras
// fijas. Así el título, el buscador, los filtros, la ruta y el inicio del
// resultado quedan a la vista de una sola vez y nunca hay que subir a mano.
// Antes el encuadre al bajar de nivel se hacía sobre los KPIs, y el título
// terminaba fuera de la pantalla.
// `alInstante` para los movimientos que van dentro de una View Transition:
// ahí el encuadre tiene que quedar hecho ANTES de que el navegador capture la
// pantalla nueva. Si se deja suave, el cruce corre primero, el navegador ancla
// la vista a lo que ya estaba --y la página se queda abajo, sin el título--,
// que es justo lo que pasaba al Volver y al usar las migas de pan.
function mxScrollToHead(alInstante){
  const ancla = document.getElementById('mx-anchor');
  // Si la pestaña Matrices no está a la vista --al cargar la página está
  // oculta-- no hay nada que encuadrar: mover la página ahí sería un salto
  // de la nada.
  if (!ancla || !ancla.offsetParent) return;
  const fijo = (document.querySelector('.topbar')?.offsetHeight || 0)
             + (document.querySelector('.tab-bar-wrap')?.offsetHeight || 0);
  const y = ancla.getBoundingClientRect().top + window.scrollY - fijo - 12;
  window.scrollTo({ top:Math.max(0,y), behavior:alInstante ? 'auto' : 'smooth' });
}

// ── Pantalla 1 · tarjetas por año ─────────────────────
async function mxShowPicker(){
  mxState.year = null;
  mxState.section = null;
  document.getElementById('mx-explorer').style.display = 'none';
  document.getElementById('mx-sections').style.display = 'none';
  document.getElementById('mx-head-right').textContent = '';
  const box = document.getElementById('mx-picker');
  box.style.display = 'block';
  box.innerHTML = '<div class="mx-spin"><div class="ring"></div> Cargando matrices…</div>';

  // Se piden todas las matrices a la vez --dos apartados por año-- y con
  // allSettled: si una hoja falla, las demás igual se muestran en vez de
  // dejar la pantalla en blanco.
  const apartados = Object.keys(MX_SECCIONES);
  const tareas = [];
  for (const y of MX_ANIOS)
    for (const sc of apartados)
      if ((MATRICES[sc]||{})[y]) tareas.push({ sc, y, p:mxLoad(sc, y) });
  const estados = await Promise.allSettled(tareas.map(t=>t.p));
  const fallos = tareas.filter((t,i)=> estados[i].status === 'rejected');

  if (fallos.length === tareas.length){
    const causa = estados[0] && estados[0].reason ? estados[0].reason.message : 'sin respuesta';
    box.innerHTML = '<p class="empty-state">⚠ No se pudieron cargar las matrices: ' + mxEsc(causa) + '</p>';
    return;
  }

  box.innerHTML = '<div class="mx-years">' + MX_ANIOS.map((y,i)=>{
    // El año reúne sus apartados: las cifras son la suma de los dos.
    const rows = apartados.flatMap(sc => mxRows(sc, y));
    const t = mxTotals(rows);
    const conFolios = mxTieneFolios(rows);
    // La leyenda nombra los apartados que ese año tiene, no una lista fija.
    const nombres = apartados.filter(sc => (MATRICES[sc]||{})[y])
                             .map(sc => MX_SECCIONES[sc].corto.toLowerCase());
    return `<button class="mx-year" style="--i:${i}" data-year="${y}">
      <div class="mx-year-num">${y}</div>
      <div class="mx-year-name">Transferencias primarias · ${mxEsc(nombres.join(' y '))}</div>
      <div class="mx-year-stats">
        <div class="mx-year-stat"><b>${fmt(nombres.length)}</b><span>Apartados</span></div>
        <div class="mx-year-stat"><b>${fmt(t.exp)}</b><span>Expedientes</span></div>
        <div class="mx-year-stat"><b>${fmt(t.cajas)}</b><span>Cajas</span></div>
        <div class="mx-year-stat"><b>${conFolios?fmtS(t.folios):'—'}</b><span>Folios</span></div>
        <div class="mx-year-stat"><b>${fmt(t.tps)}</b><span>Transferencias</span></div>
      </div>
      <div class="mx-year-go">Ver apartados →</div>
    </button>`;
  }).join('') + '</div>' +
  (fallos.length
    ? '<p class="mx-count" style="margin-top:14px">⚠ No respondió la matriz de ' +
      fallos.map(f=>mxEsc(MX_SECCIONES[f.sc].corto.toLowerCase() + ' ' + f.y)).join(' ni la de ') +
      '. Vuelve a cargar la página para reintentar.</p>'
    : '');

  box.querySelectorAll('.mx-year').forEach(b=>
    b.addEventListener('click', ()=> mxShowSections(b.dataset.year)));
  mxScrollToHead();
}

// ── Pantalla 1.5 · apartados del año ───────────────────
// Las mismas tarjetas del selector de año, un escalón más abajo: qué
// inventario del año se quiere consultar.
function mxShowSections(year){
  mxState.year = year;
  mxState.section = null;
  document.getElementById('mx-picker').style.display = 'none';
  document.getElementById('mx-explorer').style.display = 'none';
  const box = document.getElementById('mx-sections');
  box.style.display = 'block';
  document.getElementById('mx-head-right').innerHTML =
    'Matriz ' + year + ' <span class="live"><span class="live-dot"></span>en vivo</span>';

  // El año solo ofrece los apartados que ya tienen matriz. Los que no la
  // tienen --las unidades administrativas de 2022, 2023 y 2024-- ni se
  // anuncian: aparecerán solos el día que se agregue su hoja en MATRICES.
  const apartados = Object.keys(MX_SECCIONES).filter(k => (MATRICES[k]||{})[year]);

  // Las cinco cifras son las de ese apartado, no las del año: cada matriz
  // cuenta lo suyo. Un apartado cuya matriz no respondió deja los mismos
  // cinco huecos con guión, para que las tarjetas midan igual.
  const stats = (vals) => `<div class="mx-year-stats">
          <div class="mx-year-stat"><b>${vals[0]}</b><span>Grupos</span></div>
          <div class="mx-year-stat"><b>${vals[1]}</b><span>Expedientes</span></div>
          <div class="mx-year-stat"><b>${vals[2]}</b><span>Cajas</span></div>
          <div class="mx-year-stat"><b>${vals[3]}</b><span>Folios</span></div>
          <div class="mx-year-stat"><b>${vals[4]}</b><span>Transferencias</span></div>
        </div>`;

  const tarjeta = (key, i) => {
    const sec = MX_SECCIONES[key];
    const rows = mxRows(key, year);
    const vacio = !rows.length;                 // la hoja no respondió
    const t = mxTotals(rows);
    const grupos = new Set(rows.map(r=>mxKey(r[sec.niveles[0].key])).filter(Boolean)).size;
    const cifras = vacio
      ? stats(['—','—','—','—','—'])
      : stats([fmt(grupos), fmt(t.exp), fmt(t.cajas),
               mxTieneFolios(rows) ? fmtS(t.folios) : '—', fmt(t.tps)]);
    const nota = vacio ? 'La matriz no respondió · ' + year : mxSub(key, year);
    const pie  = vacio ? 'Sin datos por ahora' : 'Explorar →';
    return `<button class="mx-year${vacio?' is-soon':''}" style="--i:${i}" data-sec="${key}"
        ${vacio?'aria-disabled="true"':''}>
        <div class="mx-year-kicker">${mxEsc(sec.kicker)}</div>
        <div class="mx-year-title">${mxEsc(sec.titulo)}</div>
        <div class="mx-year-name">${mxEsc(nota)}</div>
        ${cifras}
        <div class="mx-year-go${vacio?' is-soon':''}">${pie}</div>
      </button>`;
  };

  box.innerHTML = `<div class="mx-sections-nav">
      <button class="mx-btn relieve" id="mx-sections-back">← Volver a Matrices</button>
    </div>
    <div class="mx-years">` +
    apartados.map((k,i)=>tarjeta(k,i)).join('') + '</div>';

  box.querySelector('#mx-sections-back').addEventListener('click', mxShowPicker);
  box.querySelectorAll('.mx-year[data-sec]').forEach(b=>{
    if (!mxRows(b.dataset.sec, year).length) return;   // nada que explorar aún
    b.addEventListener('click', ()=> mxOpen(year, b.dataset.sec));
  });
  mxScrollToHead();
}

async function mxLoad(section, year){
  const ck = mxCK(section, year);
  if (mxCache[ck]) return mxCache[ck];
  const cfg = MATRICES[section][year];
  // Hoja compartida (id + gid) u hoja publicada como CSV (url): la misma
  // lectura en vivo, cambia solo de dónde se pide.
  const url = cfg.url ||
    `https://docs.google.com/spreadsheets/d/${cfg.id}/gviz/tq?tqx=out:csv&gid=${cfg.gid}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status + ' en matriz ' + section + ' ' + year);
  const raw = Papa.parse(await res.text(), { skipEmptyLines:false }).data;
  mxCache[ck] = mxParse(raw, section, year);
  return mxCache[ck];
}

// ── Pantalla 2 · explorador ───────────────────────────
function mxOpen(year, section){
  mxState.year = year;
  mxState.section = section || 'ua';
  mxState.rows = mxRows(mxState.section, year);
  mxState.path = [];
  mxState.q = '';
  mxState.filters = {};
  mxState.detail = null;
  mxState.limit = MX_PAGE;
  // Si esta matriz no registra folios, la gráfica no puede partir de esa
  // medida: se cae a expedientes y el botón de folios no se ofrece.
  mxState.conFolios = mxTieneFolios(mxState.rows);
  if (!mxState.conFolios && mxChartMetrica === 'folios') mxChartMetrica = 'exp';
  document.getElementById('mx-picker').style.display = 'none';
  document.getElementById('mx-sections').style.display = 'none';
  document.getElementById('mx-explorer').style.display = 'block';
  const campoQ = document.getElementById('mx-q');
  campoQ.value = '';
  campoQ.title = mxState.section === 'contratos'
    ? 'Busca en nombre del expediente, descripción, código de clasificación y contratista'
    : 'Busca en nombre del expediente, descripción y código de clasificación';
  document.getElementById('mx-head-right').innerHTML =
    'Matriz ' + year + ' · ' + mxEsc((MX_SECCIONES[mxState.section]||MX_SECCIONES.ua).corto) +
    ' <span class="live"><span class="live-dot"></span>en vivo</span>';
  mxRender();
  mxScrollToHead();
}

// Filas vigentes para alimentar un selector: la rama del árbol, la búsqueda y
// los DEMÁS filtros, nunca el propio. Así cada lista ofrece solo lo que existe
// aquí y el usuario puede seguir cambiando de opción dentro del mismo filtro.
function mxScope(exceptKey){
  const q = mxState.q.trim().toLowerCase();
  return mxState.rows.filter(r=>{
    // A propósito NO se considera la ruta del árbol: estando dentro de una
    // rama, o incluso en un expediente, el desplegable debe seguir ofreciendo
    // el resto de la matriz para poder saltar a otra cosa. Los demás filtros
    // sí cuentan, así que ninguna opción listada da cero resultados.
    for (const k in mxState.filters){
      if (k === exceptKey) continue;
      if (mxState.filters[k] && mxKey(r[k]) !== mxState.filters[k]) return false;
    }
    if (q && !r.hay.includes(q)) return false;
    return true;
  });
}

// Cuatro selectores fijos en la barra; qué columna filtra cada uno lo decide
// el apartado abierto (en contratos, el cuarto es Contratista en vez de Valor
// documental, que ahí es siempre el mismo). La clave viaja en el dataset del
// propio <select>, que es lo que lee el manejador del cambio.
function mxFillSelects(){
  const defs = (MX_SECCIONES[mxState.section] || MX_SECCIONES.ua).filtros
    .map(([key, all], i) => ['mx-f-' + (i+1), key, all]);
  for (const [id, key, all] of defs){
    const seen = new Map();
    for (const r of mxScope(key)){
      const k = mxKey(r[key]);
      if (!k) continue;
      if (!seen.has(k)) seen.set(k, { label:r[key], n:0 });
      seen.get(k).n++;
    }
    // Solo lo que existe en esta rama. Lo que no le corresponde no se lista:
    // es información de otras unidades que aquí no se tiene que ver.
    const opts = [...seen.entries()].sort((a,b)=>b[1].n-a[1].n);
    const actual = mxState.filters[key] || '';
    // Única excepción: si lo ya elegido deja de aplicar al bajar de nivel, se
    // conserva con (0). Si se quitara, el selector mostraría "Todas" mientras
    // el filtro sigue activo y la pantalla vacía no tendría explicación.
    if (actual && !seen.has(actual)) opts.push([actual, { label:actual, n:0 }]);
    const sel = document.getElementById(id);
    sel.dataset.key = key;
    sel.innerHTML = `<option value="">${all}</option>` +
      opts.map(([k,v])=>`<option value="${mxEsc(k)}">${mxEsc(trunc(v.label,34))} (${v.n})</option>`).join('');
    sel.value = actual;
  }
}

function mxRender(){
  const rows = mxFiltered();
  const t = mxTotals(rows);

  // Migas de pan
  const secActual = MX_SECCIONES[mxState.section] || MX_SECCIONES.ua;
  const crumbs = ['<button class="mx-crumb" data-level="-1">Matrices</button>',
                  '<span class="mx-sep">›</span>',
                  `<button class="mx-crumb" data-level="-2">${mxState.year}</button>`,
                  '<span class="mx-sep">›</span>',
                  `<button class="mx-crumb${mxState.path.length||mxState.detail?'':' current'}" data-level="0">${mxEsc(secActual.corto)}</button>`];
  mxState.path.forEach((p,i)=>{
    const last = i===mxState.path.length-1 && !mxState.detail;
    crumbs.push('<span class="mx-sep">›</span>',
      `<button class="mx-crumb${last?' current':''}" data-level="${i+1}">${mxEsc(trunc(p.label,38))}</button>`);
  });
  if (mxState.detail) crumbs.push('<span class="mx-sep">›</span>',
    '<button class="mx-crumb current">Expediente</button>');
  const cEl = document.getElementById('mx-crumbs');
  cEl.innerHTML = crumbs.join('');
  cEl.querySelectorAll('.mx-crumb[data-level]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const lv = +b.dataset.level;
      if (lv === -1) { mxShowPicker(); return; }
      if (lv === -2) { mxShowSections(mxState.year); return; }
      conTransicion(()=>{
        mxState.path = mxState.path.slice(0, lv);
        mxState.detail = null;
        mxState.limit = MX_PAGE;
        mxRender();
        mxScrollToHead(true);
      });
    });
  });

  // Botón Volver: siempre presente en el explorador, nombrando su destino.
  const destino = mxState.detail
    ? 'la lista'
    : (mxState.path.length
        ? (mxState.path.length > 1 ? trunc(mxState.path[mxState.path.length-2].label, 26) : secActual.corto)
        : mxState.year);
  document.getElementById('mx-back').textContent = '← Volver a ' + destino;

  // Los selectores se recalculan en cada vista para ofrecer solo lo que existe
  // en la rama actual; de lo contrario la mayoría de las opciones daba cero.
  mxFillSelects();

  // KPIs del subconjunto actual. En las vistas de grupos se antepone cuántos
  // hay en este nivel; en la lista de expedientes ya no hay grupos que contar.
  const niveles = mxNiveles();
  const depth = mxState.path.length;
  const enNodos = !mxState.detail && depth < niveles.length;
  let kpiGrupos = '';
  if (enNodos){
    const lvKey = niveles[depth].key;
    kpiGrupos = `<div class="mx-kpi"><b>${fmt(new Set(rows.map(r=>mxKey(r[lvKey])||'(SIN DATO)')).size)}</b><span>Grupos</span></div>`;
  }
  const kpis = document.getElementById('mx-kpis');
  // Cuántas cifras van en el renglón: cinco cuando hay grupos, cuatro cuando
  // no. Se dice con una variable y no escribiendo las columnas aquí, porque
  // un estilo en línea le gana a la hoja y dejaba las cinco cifras apretadas
  // --y fuera de la pantalla-- en un teléfono.
  kpis.style.setProperty('--mx-cols', enNodos ? 5 : 4);
  // Folios: un 0 aquí se leería como "ninguno". Cuando la matriz no registra
  // la columna, va un guión y el porqué en el título.
  const kpiFolios = mxState.conFolios
    ? `<div class="mx-kpi"><b>${fmt(t.folios)}</b><span>Folios</span></div>`
    : `<div class="mx-kpi" title="Esta matriz no registra folios"><b>—</b><span>Folios</span></div>`;
  kpis.innerHTML = kpiGrupos +
    `<div class="mx-kpi"><b>${fmt(t.exp)}</b><span>Expedientes</span></div>
     <div class="mx-kpi"><b>${fmt(t.cajas)}</b><span>Cajas</span></div>` + kpiFolios +
    `<div class="mx-kpi"><b>${fmt(t.tps)}</b><span>Transferencias</span></div>`;

  // En la ficha de un expediente no hay nivel que agrupar, así que tampoco
  // hay gráfica que imprimir. El botón no depende de que esté desplegada:
  // la hoja se dibuja aparte, no copia la de pantalla.
  const btnPdf = document.getElementById('mx-pdf');
  btnPdf.disabled = !rows.length || !mxNivelGrafica();
  btnPdf.title = btnPdf.disabled
    ? 'Abre un nivel con grupos para poder imprimir su gráfica'
    : `Gráfica de ${mxNivelGrafica().titulo.toLowerCase()} en A4 horizontal`;

  mxPintaGrafica(rows);

  const body = document.getElementById('mx-body');
  if (mxState.detail) { mxRenderDetail(body); return; }

  if (depth < niveles.length) mxRenderNodes(body, rows, depth);
  else mxRenderTable(body, rows);
}

// Los nombres de contratista llegan a 177 caracteres --razones sociales con
// participación conjunta--. Se recortan en la tarjeta, con el nombre completo
// en el título al pasar el cursor, para que una tarjeta larga no estire de
// alto a toda su fila.
function mxRenderNodes(body, rows, depth){
  const lv = mxNiveles()[depth];
  const groups = new Map();
  for (const r of rows){
    const k = mxKey(r[lv.key]) || '(SIN DATO)';
    if (!groups.has(k)) groups.set(k, { label:r[lv.key] || '(sin dato)', rows:[] });
    groups.get(k).rows.push(r);
  }
  const list = [...groups.entries()]
    .map(([k,v])=>({ k, label:v.label, t:mxTotals(v.rows) }))
    .sort((a,b)=> b.t.exp - a.t.exp);

  if (!list.length){ body.innerHTML = '<p class="empty-state">Sin resultados con estos filtros.</p>'; return; }

  const max = list[0].t.exp;
  body.innerHTML =
    `<div class="mx-count">${lv.label} · ${list.length} ${list.length===1?'grupo':'grupos'}</div>` +
    '<div class="mx-nodes">' + list.map((g,i)=>`
      <button class="mx-node" style="--i:${Math.min(i,9)}" data-k="${mxEsc(g.k)}" data-label="${mxEsc(g.label)}">
        <div class="mx-node-name" title="${mxEsc(g.label)}">${mxEsc(trunc(g.label,116))}</div>
        <div class="mx-node-bar"><i style="width:${Math.max(3,(g.t.exp/max)*100)}%"></i></div>
        <div class="mx-node-meta">
          <span><b>${fmt(g.t.exp)}</b> exp</span>
          <span><b>${fmt(g.t.cajas)}</b> cajas</span>
          ${mxState.conFolios ? `<span><b>${fmtS(g.t.folios)}</b> folios</span>` : ''}
        </div>
      </button>`).join('') + '</div>';

  body.querySelectorAll('.mx-node').forEach(b=>{
    b.addEventListener('click', ()=>{
      // Sin View Transition a propósito: la transición suspende el renderizado
      // mientras captura, y se tragaba la entrada escalonada de las tarjetas
      // nuevas. Al bajar, el escalonado es la señal correcta —"esto es nuevo,
      // aquí llega"—; el cruce se reserva para volver y para la ficha.
      mxState.path.push({ key:b.dataset.k, label:b.dataset.label });
      mxState.limit = MX_PAGE;
      mxRender();
      mxScrollToHead();
    });
  });
}

function mxRenderTable(body, rows){
  const shown = rows.slice(0, mxState.limit);
  // La última columna se adapta a la matriz: donde hay folios, folios; en
  // contratos esa columna viene vacía, así que su lugar lo ocupa el
  // contratista, que es el dato que ahí se busca.
  const ultima = mxState.conFolios
    ? { th:'<th class="num">Folios</th>', td:r=>`<td class="num">${fmt(r.folios)}</td>` }
    : { th:'<th>Contratista</th>',        td:r=>`<td>${mxEsc(trunc(r.contratista,34))}</td>` };
  body.innerHTML =
    `<div class="mx-count">Expedientes · mostrando ${fmt(shown.length)} de ${fmt(rows.length)}</div>
    <div class="card" style="padding:10px 14px">
      <div class="tbl-wrap" style="margin-top:0">
        <table>
          <thead><tr>
            <th>Código</th><th>Expediente</th><th>Descripción</th>
            <th class="num">Caja</th><th>Inicio</th><th>Cierre</th>${ultima.th}
          </tr></thead>
          <tbody>${shown.map(r=>`
            <tr class="mx-exp-row" data-i="${r.i}">
              <td style="font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--accent)">${mxEsc(r.codigo)}</td>
              <td class="bold">${mxEsc(trunc(r.nombre,52))}</td>
              <td>${mxEsc(trunc(r.desc,58))}</td>
              <td class="num">${mxEsc(r.caja)}</td>
              <td style="font-size:12px">${mxEsc(r.fini)}</td>
              <td style="font-size:12px">${mxEsc(r.fcierre)}</td>
              ${ultima.td(r)}
            </tr>`).join('')}
          </tbody>
        </table>
        ${rows.length ? '' : '<p class="empty-state">Sin resultados con estos filtros.</p>'}
      </div>
    </div>` +
    (shown.length < rows.length
      ? `<div class="mx-more"><button class="mx-btn" id="mx-more">Mostrar ${Math.min(MX_PAGE, rows.length-shown.length)} más</button></div>`
      : '');

  body.querySelectorAll('.mx-exp-row').forEach(tr=>{
    tr.addEventListener('click', ()=>{
      conTransicion(()=>{
        mxState.detail = mxState.rows[+tr.dataset.i];
        mxRender();
        mxScrollToHead(true);
      });
    });
  });
  const more = document.getElementById('mx-more');
  if (more) more.addEventListener('click', ()=>{ mxState.limit += MX_PAGE; mxRender(); });
}

function mxRenderDetail(body){
  const r = mxState.detail;
  const f = (label, value, wide) =>
    `<div class="mx-field${wide?' wide':''}"><span>${label}</span><b>${mxEsc(value||'—')}</b></div>`;
  body.innerHTML =
    `<div class="card">
      <div class="mx-detail-head">
        <div>
          <div class="mx-detail-title">${mxEsc(r.nombre||'(sin nombre)')}</div>
          <div class="mx-detail-code">${mxEsc(r.codigo)}</div>
        </div>
      </div>
      <div class="mx-fields">
        ${f('Descripción', r.desc, true)}
        ${r.contratista ? f('Contratista', r.contratista, true) : ''}
        ${f('Unidad Administrativa', r.ua)}
        ${f('Área Generadora', r.area)}
        ${f('Sección documental', r.seccion)}
        ${f('Serie documental', r.serie)}
        ${f('Transferencia', r.tp)}
        ${f('No. de caja', r.caja)}
        ${f('No. secuencial', r.sec)}
        ${f('Fecha de inicio', r.fini)}
        ${f('Fecha de cierre', r.fcierre)}
        ${f('Folios', r.folios ? fmt(r.folios) : '')}
        ${f('Original', r.original)}
        ${f('Copia', r.copia)}
      </div>

      <details class="mx-acc">
        <summary>Datos de control y plazos</summary>
        <div class="mx-fields">
          ${f('Valor documental primario', r.valor)}
          ${f('Plazo en archivo de trámite', r.plazoT)}
          ${f('Plazo en archivo de concentración', r.plazoC)}
          ${f('Total de cajas declarado', r.totalCajas)}
          ${f('Expedientes declarados', r.expedientes)}
        </div>
      </details>
    </div>`;
}

// Sube un escalón: del detalle a la lista, de un nivel al anterior y, desde la
// raíz del apartado, de vuelta a los apartados del año.
function mxBack(){
  if (mxState.detail){
    conTransicion(()=>{ mxState.detail = null; mxRender(); mxScrollToHead(true); });
    return;
  }
  if (mxState.path.length){
    conTransicion(()=>{
      mxState.path.pop();
      mxState.limit = MX_PAGE;
      mxRender();
      mxScrollToHead(true);
    });
    return;
  }
  mxShowSections(mxState.year);
}


// ── Gráfica del nivel actual ──────────────────────────────────────────
// Grafica exactamente lo que está listado abajo: los grupos del nivel en
// que estás, con los mismos filtros y búsqueda aplicados. Una sola serie,
// así que el color va por magnitud y no por identidad: un solo tono.
const MX_METRICAS = [
  {k:'exp',    etiqueta:'Expedientes', uno:'expediente', varios:'expedientes', corto:'exp.'},
  {k:'cajas',  etiqueta:'Cajas',       uno:'caja',       varios:'cajas',       corto:'cajas'},
  {k:'folios', etiqueta:'Folios',      uno:'folio',      varios:'folios',      corto:'folios'}
];
const MX_TOPE_BARRAS = 14;   // más allá, las barras dejan de leerse
let mxChartVisible = false;
let mxChartMetrica = 'exp';
let mxChartObj = null;

// Qué agrupa la vista actual. En la lista de expedientes ya no hay nivel
// de árbol, así que se agrupa por caja: es la división natural que sigue.
function mxNivelGrafica(){
  const niveles = mxNiveles();
  const d = mxState.path.length;
  if (mxState.detail) return null;
  if (d < niveles.length) return { clave:niveles[d].key, titulo:niveles[d].label };
  return { clave:'caja', titulo:'Caja', prefijo:'Caja ' };
}

// Medidas que esta matriz puede graficar: sin folios, no se ofrece folios.
function mxMetricas(){
  return MX_METRICAS.filter(m => m.k !== 'folios' || mxState.conFolios);
}

// `nivel.prefijo` nombra la etiqueta cuando el valor crudo es solo un numero
// --las cajas se llaman 1, 2, 3--, de modo que el eje diga "Caja 5" y no "5".
function mxDatosGrafica(rows, nivel){
  const clave = nivel.clave, pre = nivel.prefijo || '';
  const g = new Map();
  for (const r of rows){
    const k = mxKey(r[clave]) || '(SIN DATO)';
    if (!g.has(k)) g.set(k, { etiqueta:r[clave] ? pre + r[clave] : '(sin dato)', filas:[] });
    g.get(k).filas.push(r);
  }
  let lista = [...g.values()].map(v=>({ etiqueta:v.etiqueta, ...mxTotals(v.filas) }));
  lista.sort((a,b)=> b[mxChartMetrica] - a[mxChartMetrica]);
  if (lista.length > MX_TOPE_BARRAS){
    const resto = lista.slice(MX_TOPE_BARRAS);
    const suma = resto.reduce((a,x)=>({
      exp:a.exp+x.exp, cajas:a.cajas+x.cajas, folios:a.folios+x.folios
    }), {exp:0,cajas:0,folios:0});
    lista = lista.slice(0, MX_TOPE_BARRAS);
    lista.push({ etiqueta:`Otros (${resto.length} grupos)`, ...suma, esResto:true });
  }
  return lista;
}

// La grafica se ajusta al ancho real de su tarjeta: con poco espacio la
// tipografia baja un punto, las barras adelgazan y las etiquetas del eje se
// recortan antes. El hueco de la derecha se calcula a partir del texto mas
// largo que hay que escribir ahi, para que la cifra no quede cortada; y se
// limita al 42% del ancho, para que tampoco se coma las barras.
function mxMedidasGrafica(ancho, largoPleno, largoBreve){
  const compacto = ancho < 560;
  const fuente = compacto ? 10 : 11;
  const minDibujo = compacto ? 90 : 120;
  // Cuanto texto cabe en el eje. Son dos topes a la vez: lo que sobra tras
  // reservar el hueco de las cifras y un area de dibujo minima, y el tercio
  // del ancho que Chart.js concede como maximo a un eje lateral --pasarse de
  // ahi no ensancha el eje, recorta la etiqueta por la izquierda--.
  // Medido en esta pagina: DM Sans avanza ~0.57em por caracter.
  const calc = largo => {
    const pedido = Math.round(largo * fuente * 0.62) + 18;   // mono avanza ~0.62em
    const hueco = Math.min(pedido, Math.round(ancho * 0.42));
    const eje = Math.min(ancho - hueco - minDibujo, ancho / 3 - 20);
    return { hueco, tope: Math.floor(eje / (fuente * 0.60)) };
  };
  // Con sitio de sobra la unidad va entera ("33 expedientes"); solo cuando el
  // eje se quedaria sin letras legibles se cambia por su abreviatura.
  let m = calc(largoPleno), abrevia = false;
  if (m.tope < 16){
    const b = calc(largoBreve);
    if (b.tope > m.tope){ m = b; abrevia = true; }
  }
  return {
    fuente, abrevia,
    hueco: m.hueco,
    barra: compacto ? 26 : 30,
    tope: Math.max(6, Math.min(42, m.tope))
  };
}

function mxPintaGrafica(rows){
  const caja = document.getElementById('mx-chart');
  const nivel = mxNivelGrafica();
  const btn = document.getElementById('mx-chart-toggle');

  // En la ficha de un expediente no hay nada que agrupar: se oculta el botón.
  if (!nivel){
    btn.style.display = 'none';
    caja.style.display = 'none';
    return;
  }
  btn.style.display = '';
  btn.textContent = mxChartVisible ? 'Ocultar gráfica' : 'Ver en gráfica';
  if (!mxChartVisible){ caja.style.display = 'none'; return; }

  const datos = mxDatosGrafica(rows, nivel);
  const metrica = MX_METRICAS.find(m=>m.k===mxChartMetrica);

  caja.style.display = 'block';
  caja.innerHTML = `
    <div class="card" style="margin-bottom:20px">
      <div class="mx-chart-head">
        <div>
          <div class="card-title">${mxEsc(nivel.titulo)} · ${metrica.etiqueta.toLowerCase()}</div>
          <div class="card-sub" style="margin-bottom:0">${datos.length} ${datos.length===1?'grupo':'grupos'} · ordenados de mayor a menor</div>
        </div>
        <div class="toggle-group" id="mx-chart-metrica">
          ${mxMetricas().map(m=>`<button data-m="${m.k}"${m.k===mxChartMetrica?' class="active"':''}>${m.etiqueta}</button>`).join('')}
        </div>
      </div>
      <div class="chart-wrap" id="mx-wrap"><canvas id="mx-canvas"></canvas></div>
    </div>`;

  caja.querySelectorAll('#mx-chart-metrica button').forEach(b=>{
    b.addEventListener('click', ()=>{ mxChartMetrica = b.dataset.m; mxRender(); });
  });

  // Se mide ya montado el contenedor: el alto depende de cuantas barras hay y
  // de cuanto mide cada una, que a su vez depende del ancho disponible.
  const wrap = document.getElementById('mx-wrap');
  const armada = mxConfigGrafica(datos, metrica, wrap.clientWidth || 720);
  wrap.style.height = armada.alto + 'px';

  if (mxChartObj){ mxChartObj.destroy(); mxChartObj = null; }
  mxChartObj = new Chart(document.getElementById('mx-canvas'), armada.config);
}

// La config vive aparte porque la usan dos destinos con anchos distintos: la
// tarjeta en pantalla y la hoja del PDF. Pasarle el ancho --en vez de leer la
// ventana-- es lo que permite que el PDF salga a su propia medida.
function mxConfigGrafica(datos, metrica, ancho){
  // Lo que se escribe al final de cada barra: la cifra y su unidad, en
  // singular cuando vale uno ("1 expediente", "33 expedientes").
  const texto = (v, breve) => `${fmt(v)} ${breve ? metrica.corto : (v===1 ? metrica.uno : metrica.varios)}`;
  const valores = datos.map(d=>d[metrica.k]);
  const largoDe = breve => valores.reduce((m,v)=>Math.max(m, texto(v,breve).length), 0);
  const med = mxMedidasGrafica(ancho, largoDe(false), largoDe(true));
  const cifra = v => texto(v, med.abrevia);
  const alto = Math.min(540, Math.max(190, datos.length*med.barra + 56));

  const config = {
    type:'bar',
    data:{
      labels: datos.map(d=>trunc(d.etiqueta, med.tope)),
      datasets:[{
        label: metrica.etiqueta,
        data: valores,
        backgroundColor: datos.map(d=> d.esResto ? '#d9ccb4' : '#b8410e'),
        borderRadius:3,
        borderSkipped:false,
        barPercentage:.78,
        // En pantalla nunca llega a este grosor; es la hoja del PDF, mucho más
        // alta que la tarjeta, la que si no lo tiene saca barras como vigas.
        maxBarThickness:44
      }]
    },
    options:{
      indexAxis:'y',
      responsive:true, maintainAspectRatio:false,
      layout:{ padding:{ right:med.hueco } },
      plugins:{
        legend:{ display:false },   // una sola serie: el título ya la nombra
        tooltip:{
          callbacks:{
            title: ctx => datos[ctx[0].dataIndex].etiqueta,
            label: ctx => `${metrica.etiqueta}: ${fmt(ctx.parsed.x)}`,
            afterBody: ctx => {
              const d = datos[ctx[0].dataIndex];
              return [`${fmt(d.exp)} expedientes · ${fmt(d.cajas)} cajas · ${fmt(d.folios)} folios`];
            }
          }
        },
        datalabels:{
          // El proyecto las apaga globalmente; aquí se encienden a propósito:
          // una barra sin su cifra obliga a estimar contra el eje.
          display:true,
          anchor:'end', align:'end', clamp:true, offset:4,
          color:'#4a4036',
          font:{ family:"'JetBrains Mono',monospace", size:med.fuente, weight:'600' },
          formatter: cifra
        }
      },
      scales:{
        x:{ beginAtZero:true, grid:{ color:'rgba(26,22,18,.06)' },
            ticks:{ color:'#8a7f70', font:{ family:"'JetBrains Mono',monospace", size:med.fuente-1 },
                    callback:v=>fmtS(v) } },
        y:{ grid:{ display:false },
            ticks:{ color:'#4a4036', font:{ family:"'DM Sans',sans-serif", size:med.fuente },
                    autoSkip:false } }
      }
    }
  };
  return { config, alto, med };
}

// ── GRÁFICA EN PDF ───────────────────────────────────────────────────
// Contraparte del CSV, no su reemplazo: el CSV es dato que se vuelve a abrir
// en Excel; esto es la hoja que se imprime y se anexa. Lleva la gráfica del
// nivel en que estés, con la cabecera institucional y el alcance del que
// salió --una barra suelta en una hoja en blanco no dice de qué es--.

// Nombre de archivo compartido por el CSV y el PDF: misma ruta, misma huella.
function mxSlug(prefijo){
  return [prefijo, mxState.section || 'ua', mxState.year]
    .concat(mxState.path.map(p=>mxKey(p.label).toLowerCase().replace(/\s+/g,'-').slice(0,28)))
    .join('_');
}

// El logo pasa por canvas porque jsPDF necesita los bytes, no un <img>. Si
// falla --archivo movido, canvas manchado-- la hoja sale sin él, en vez de
// no salir.
function mxPdfLogo(){
  return new Promise(res=>{
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        res({ dato:c.toDataURL('image/png'), prop:img.naturalWidth/img.naturalHeight });
      } catch(e){ res(null); }
    };
    img.onerror = () => res(null);
    img.src = 'ATTRAPI.png';
  });
}

// La gráfica se vuelve a dibujar en un lienzo aparte en vez de copiar el de
// pantalla: así sale a la medida del hueco que le queda en la hoja --no a la
// de la ventana-- y al doble de resolución, que en papel es la diferencia
// entre leerse y no.
async function mxGraficaPNG(datos, metrica, anchoPx, altoPx){
  const armada = mxConfigGrafica(datos, metrica, anchoPx);

  const jaula = document.createElement('div');
  jaula.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff;' +
                        'width:' + anchoPx + 'px;height:' + altoPx + 'px';
  const lienzo = document.createElement('canvas');
  jaula.appendChild(lienzo);
  document.body.appendChild(jaula);

  const cfg = Object.assign({}, armada.config, {
    options: Object.assign({}, armada.config.options, {
      animation: false,
      devicePixelRatio: 2,
      plugins: Object.assign({}, armada.config.options.plugins, { tooltip:{ enabled:false } })
    })
  });

  let png = null, tmp = null;
  try {
    tmp = new Chart(lienzo, cfg);
    // Dos cuadros: el primero monta el lienzo, el segundo garantiza el trazo.
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    png = lienzo.toDataURL('image/png');
  } finally {
    if (tmp) tmp.destroy();
    jaula.remove();
  }
  return { png, prop: anchoPx / altoPx };
}

async function mxGraficaPDF(){
  const btn = document.getElementById('mx-pdf');
  if (btn.disabled) return;
  const antes = btn.textContent;
  btn.disabled = true; btn.textContent = 'Generando…';
  try { await mxArmaPDF(); }
  catch(e){
    console.error('[gráfica pdf]', e);
    // Sin diálogos del navegador: el aviso vive en el propio botón.
    btn.textContent = 'No se pudo generar';
    await new Promise(r=>setTimeout(r, 2400));
  }
  finally { btn.disabled = false; btn.textContent = antes; }
}

async function mxArmaPDF(){
  const { jsPDF } = window.jspdf;
  const ANCHO = 297, ALTO = 210, M = 10, UTIL = ANCHO - M*2, PIE = 14;

  const nivel = mxNivelGrafica();
  const rows = mxFiltered();
  if (!nivel || !rows.length) return;
  const datos = mxDatosGrafica(rows, nivel);
  if (!datos.length) return;
  const metrica = MX_METRICAS.find(m=>m.k===mxChartMetrica);
  const logo = await mxPdfLogo();

  const pdf = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4', compress:true });
  const t = mxTotals(rows);
  const hoy = new Date().toLocaleDateString('es-MX', {day:'2-digit', month:'long', year:'numeric'});
  const TINTA = [26,22,18], SUAVE = [90,82,72], ACENTO = [184,65,14], LINEA = [201,192,168];
  const tinta = c => pdf.setTextColor(c[0], c[1], c[2]);
  const recorta = (txt, w) => {
    const l = pdf.splitTextToSize(String(txt||''), w);
    return l.length > 1 ? l[0] + '…' : (l[0] || '');
  };
  const cuenta = (n, uno, varios) => fmt(n) + ' ' + (n === 1 ? uno : varios);

  // ── Cabecera institucional ──
  let x = M;
  if (logo){
    const h = 13, w = h * logo.prop;
    pdf.addImage(logo.dato, 'PNG', M, M - 1, w, h, undefined, 'FAST');
    x = M + w + 5;
  }
  tinta(TINTA); pdf.setFont('helvetica','bold'); pdf.setFontSize(8.5);
  pdf.text('DIRECCIÓN DE PROCESOS ADMINISTRATIVOS DE CONSTRUCCIÓN', x, M + 3.5);
  tinta(ACENTO); pdf.setFont('helvetica','bolditalic'); pdf.setFontSize(7.5);
  pdf.text('Subdirección de Archivo', x, M + 8);

  tinta(TINTA); pdf.setFont('helvetica','bold'); pdf.setFontSize(11);
  pdf.text('GRÁFICA DE INVENTARIO', ANCHO - M, M + 3.5, {align:'right'});
  tinta(SUAVE); pdf.setFont('helvetica','normal'); pdf.setFontSize(7.5);
  pdf.text('Matriz ' + mxState.year + ' · ' +
           (MX_SECCIONES[mxState.section]||MX_SECCIONES.ua).corto.toLowerCase() +
           ' · generada el ' + hoy, ANCHO - M, M + 8, {align:'right'});

  pdf.setDrawColor(61,51,42); pdf.setLineWidth(.5);
  pdf.line(M, M + 13, ANCHO - M, M + 13);
  let y = M + 19;

  // ── Alcance: de dónde salió esta gráfica y cuánto abarca ──
  const par = mxNiveles().map((lv,i)=>[lv.label, mxState.path[i] ? mxState.path[i].label : 'Todas']);
  const colW = UTIL / 2, etqW = 31;
  for (let i=0;i<par.length;i+=2){
    for (let j=0;j<2 && i+j<par.length;j++){
      const px = M + j*colW;
      pdf.setFont('helvetica','bold'); pdf.setFontSize(6.5); tinta(SUAVE);
      pdf.text(par[i+j][0].toUpperCase(), px, y);
      pdf.setFont('helvetica','normal'); pdf.setFontSize(8); tinta(TINTA);
      pdf.text(recorta(par[i+j][1], colW - etqW - 6), px + etqW, y);
    }
    y += 5.4;
  }
  y += 1.2;
  pdf.setFont('helvetica','bold'); pdf.setFontSize(8); tinta(ACENTO);
  pdf.text([cuenta(t.exp, 'expediente', 'expedientes'),
            cuenta(t.cajas, 'caja', 'cajas'),
            cuenta(t.tps, 'transferencia', 'transferencias'),
            cuenta(t.folios, 'folio', 'folios')].join('   ·   '), M, y);

  const sueltos = Object.keys(mxState.filters).filter(k=>mxState.filters[k]);
  if (mxState.q.trim() || sueltos.length){
    pdf.setFont('helvetica','italic'); pdf.setFontSize(6.8); tinta(SUAVE);
    const notas = [];
    if (mxState.q.trim()) notas.push('búsqueda "' + mxState.q.trim() + '"');
    if (sueltos.length) notas.push('filtros activos: ' + sueltos.join(', '));
    pdf.text('Subconjunto filtrado — ' + notas.join(' · '), ANCHO - M, y, {align:'right'});
  }
  pdf.setDrawColor(LINEA[0],LINEA[1],LINEA[2]); pdf.setLineWidth(.2);
  pdf.line(M, y + 3, ANCHO - M, y + 3);
  y += 9;

  // ── Qué mide la gráfica ──
  pdf.setFont('helvetica','bold'); pdf.setFontSize(10); tinta(TINTA);
  pdf.text(nivel.titulo + ' · ' + metrica.etiqueta.toLowerCase(), M, y);
  pdf.setFont('helvetica','normal'); pdf.setFontSize(7.5); tinta(SUAVE);
  pdf.text(datos.length + (datos.length === 1 ? ' grupo' : ' grupos') +
           ' · ordenados de mayor a menor', ANCHO - M, y, {align:'right'});
  y += 5;

  // ── La gráfica se dibuja al tamaño del hueco que quedó, no al revés: de
  //    otro modo la hoja terminaba con media página en blanco. ──
  const dispAlto = ALTO - PIE - y;
  const PX_MM = 1100 / UTIL;
  const grafica = await mxGraficaPNG(datos, metrica, 1100, Math.round(dispAlto * PX_MM));
  pdf.addImage(grafica.png, 'PNG', M, y, UTIL, dispAlto, undefined, 'FAST');

  // ── Pie ──
  pdf.setFont('helvetica','normal'); pdf.setFontSize(6.8); tinta(SUAVE);
  pdf.text('ATTRAPI · Archivo de Concentración', M, ALTO - 7);
  pdf.text('Hoja 1 de 1', ANCHO - M, ALTO - 7, {align:'right'});

  pdf.save(mxSlug('grafica') + '.pdf');
}

function mxExport(){
  const rows = mxFiltered();
  if (!rows.length) return;
  const cols = [
    ['No. Sec.','sec'],['No. de Transferencia','tp'],
    // Columna propia de la matriz de contratos: se exporta solo si la trae.
    ...(rows.some(r=>r.contratista) ? [['Contratista','contratista']] : []),
    ['Unidad Administrativa','ua'],
    ['Área Generadora','area'],['Sección','seccion'],['Serie Documental','serie'],
    ['Plazo trámite','plazoT'],['Plazo concentración','plazoC'],['Valor Documental','valor'],
    ['Total de cajas','totalCajas'],['Expedientes','expedientes'],['No. de caja','caja'],
    ['Código de clasificación','codigo'],['Nombre del expediente','nombre'],['Descripción','desc'],
    ['Fecha de inicio','fini'],['Fecha de cierre','fcierre'],['Original','original'],
    ['Copia','copia'],['Folios','folios']
  ];
  // Excel interpreta el contenido del CSV aunque venga entrecomillado: la
  // transferencia 07/2025 la abría como la fecha "jul-2025" y una caja
  // "1-2" como "02-ene". Las columnas que son clave y no cantidad salen
  // envueltas en ="…", que es como Excel y Sheets entienden "esto es texto,
  // no lo conviertas"; así el archivo exportado se lee igual que en Drive.
  // El resto de las columnas se deja tal cual para que las cifras sigan
  // sirviendo para sumar.
  const CLAVES = new Set(['tp','caja','codigo']);
  const q = v => '"' + String(v??'').replace(/"/g,'""') + '"';
  const qClave = v => {
    const s = String(v??'');
    return s === '' ? '""' : '"=""' + s.replace(/"/g,'""') + '"""';
  };
  const celda = (r,c) => (CLAVES.has(c[1]) ? qClave : q)(r[c[1]]);
  const csv = [cols.map(c=>q(c[0])).join(',')]
    .concat(rows.map(r=>cols.map(c=>celda(r,c)).join(','))).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿'+csv], {type:'text/csv;charset=utf-8'}));
  a.download = mxSlug('matriz') + '.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
}

(function mxBind(){
  let tmr;
  document.getElementById('mx-q').addEventListener('input', e=>{
    clearTimeout(tmr);
    tmr = setTimeout(()=>{
      mxState.q = e.target.value;
      mxState.limit = MX_PAGE;
      mxState.detail = null;
      mxRender();
    }, 180);
  });
  for (const id of ['mx-f-1','mx-f-2','mx-f-3','mx-f-4']){
    document.getElementById(id).addEventListener('change', e=>{
      // Qué columna filtra este selector depende del apartado: la puso
      // mxFillSelects en su dataset al llenarlo.
      mxState.filters[e.target.dataset.key] = e.target.value;
      // Elegir en un filtro es navegar, no estrechar: se suelta la ruta del
      // árbol y la ficha abierta para que la selección mande sobre toda la
      // matriz. Si no, estando dentro de una rama la elección no tendría
      // efecto visible o daría cero.
      mxState.path = [];
      mxState.detail = null;
      mxState.limit = MX_PAGE;
      mxRender();
      mxScrollToHead();
    });
  }
  document.getElementById('mx-clear').addEventListener('click', ()=>{
    mxState.q = '';
    mxState.filters = {};
    mxState.detail = null;
    mxState.limit = MX_PAGE;
    document.getElementById('mx-q').value = '';
    mxRender();
    mxScrollToHead();
  });
  document.getElementById('mx-export').addEventListener('click', mxExport);
  document.getElementById('mx-pdf').addEventListener('click', mxGraficaPDF);
  document.getElementById('mx-back').addEventListener('click', mxBack);
  document.getElementById('mx-chart-toggle').addEventListener('click', ()=>{
    mxChartVisible = !mxChartVisible;
    mxRender();
  });

  // Las medidas de la grafica se derivan del ancho, y Chart.js solo reajusta
  // el lienzo: para recalcular recorte, tipografia y hueco hay que repintarla.
  let mxResizeT;
  window.addEventListener('resize', ()=>{
    if (!mxChartVisible || !mxState.year) return;
    clearTimeout(mxResizeT);
    mxResizeT = setTimeout(()=>{
      if (mxChartVisible && mxState.year) mxPintaGrafica(mxFiltered());
    }, 160);
  });
})();

let mxReady = false;
function mxInit(){
  if (mxReady) return;
  mxReady = true;
  mxShowPicker();
}
