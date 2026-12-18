// =========================================================
// APP.JS — Toda la lógica de la página (datos, pantallas y botones)
// =========================================================

// Anti-clickjacking: si otra página nos mete adentro de un marco (iframe) invisible
// para robarte clics, no mostramos nada más que un link a la página real.
if (window.top !== window.self) {
  document.body.innerHTML = '<p style="padding:32px"><a style="color:#fff" target="_blank" rel="noopener" href="' + location.pathname + '">Abrir IRONLOG</a></p>';
  throw new Error('IRONLOG no funciona dentro de otra página');
}

/* =========================================================
   2) ILUSTRACIONES SVG
   Por qué SVG y no fotos: son código, pesan casi nada, se ven
   nítidas en cualquier tamaño y no dependen de internet.
   Cada persona se arma con "huesos": líneas gruesas con puntas
   redondeadas. Así, cambiando coordenadas, cambia la pose.
   ========================================================= */
const C = { bg:'#0d0d0f', metal:'#6e737b', metalDk:'#3b3f45', skin:'#f1ede6', line:'#111', shirt:'#f5c518', shorts:'#151515', shoe:'#fafafa' };

// Una extremidad = borde oscuro grueso + relleno claro encima (efecto "contorno")
function limb(pts, w = 9, color = C.skin) {
  const d = 'M' + pts.map(p => p.join(',')).join(' L');
  return `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// Persona completa. p = {head, sh, hp, armB, armF, legB, legF}
// armB/legB = brazo/pierna de atrás (se dibuja primero y más oscuro)
function person(p) {
  const back = '#cfc9bf';
  let s = '';
  s += limb([p.hp, ...p.legB], 10, back) + foot(p.legB.at(-1));
  s += limb([p.sh, ...p.armB], 8, back);
  // Torso (remera amarilla) y short
  s += `<path d="M${p.sh} L${p.hp}" stroke="${C.line}" stroke-width="26" stroke-linecap="round"/>
        <path d="M${p.sh} L${p.hp}" stroke="${C.shirt}" stroke-width="22" stroke-linecap="round"/>`;
  const mid = [(p.hp[0] * 2 + p.legF[0][0]) / 3, (p.hp[1] * 2 + p.legF[0][1]) / 3];
  s += `<path d="M${p.hp} L${mid}" stroke="${C.shorts}" stroke-width="20" stroke-linecap="round"/>`;
  // Rayito en la remera (detalle de marca, como en la imagen de referencia)
  const cx = (p.sh[0] + p.hp[0]) / 2, cy = (p.sh[1] + p.hp[1]) / 2;
  s += `<path d="M${cx + 2},${cy - 7} l-5,7 h4 l-3,7 l7,-9 h-4 z" fill="#fff"/>`;
  s += limb([p.hp, ...p.legF], 10) + foot(p.legF.at(-1));
  // Cabeza + pelo
  s += `<circle cx="${p.head[0]}" cy="${p.head[1]}" r="10" fill="${C.skin}" stroke="${C.line}" stroke-width="2.5"/>
        <path d="M${p.head[0] - 10},${p.head[1] - 1} q2,-13 12,-12 q9,1 8,8 q-6,-4 -11,-1 q-5,2 -9,5z" fill="${C.line}"/>`;
  s += limb([p.sh, ...p.armF], 8);
  return s;
}
function foot([x, y]) {
  return `<ellipse cx="${x + 3}" cy="${y + 2}" rx="8" ry="4.5" fill="${C.shoe}" stroke="${C.line}" stroke-width="2"/>`;
}
function dumbbell(x, y, r = 0) {
  return `<g transform="translate(${x},${y}) rotate(${r})">
    <rect x="-11" y="-2" width="22" height="4" fill="${C.metal}"/>
    <rect x="-15" y="-7" width="6" height="14" rx="2" fill="${C.metalDk}" stroke="${C.line}" stroke-width="1.5"/>
    <rect x="9" y="-7" width="6" height="14" rx="2" fill="${C.metalDk}" stroke="${C.line}" stroke-width="1.5"/></g>`;
}
function frame(inner) {
  return `<svg viewBox="0 0 200 160" width="100%" xmlns="http://www.w3.org/2000/svg" role="img">
    <rect width="200" height="160" fill="${C.bg}"/>
    <ellipse cx="100" cy="146" rx="88" ry="7" fill="#000" opacity=".6"/>${inner}</svg>`;
}

// Cada tipo de equipo: etiqueta + dibujo (equipo de fondo + persona en pose)
const EQUIP = {
  maquina: { label: 'Máquina', svg: () => frame(`
      <rect x="18" y="18" width="44" height="124" rx="10" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="26" y="30" width="28" height="44" rx="3" fill="${C.metalDk}"/>
      <rect x="29" y="38" width="22" height="2.5" fill="${C.shirt}"/>
      ${[80, 88, 96, 104, 112, 120].map(y => `<rect x="28" y="${y}" width="24" height="6" fill="#222" stroke="#555" stroke-width=".8"/>`).join('')}
      <path d="M60,64 L100,68" stroke="${C.metal}" stroke-width="5"/>
      <rect x="100" y="108" width="52" height="8" rx="3" fill="#222" stroke="${C.line}" stroke-width="2"/>
      <rect x="146" y="46" width="11" height="66" rx="4" fill="#222" stroke="${C.line}" stroke-width="2" transform="rotate(8 151 80)"/>
      <path d="M126,116 L126,142 M110,142 L150,142" stroke="${C.metal}" stroke-width="5"/>
      ${person({ head: [140, 40], sh: [139, 60], hp: [134, 102], armB: [[120, 66], [102, 66]], armF: [[122, 72], [100, 70]], legB: [[108, 104], [106, 136]], legF: [[104, 108], [98, 138]] })}
      <rect x="94" y="64" width="12" height="5" rx="2" fill="#222"/>`) },

  prensa: { label: 'Prensa (discos)', svg: () => frame(`
      <path d="M20,140 L168,42" stroke="${C.metal}" stroke-width="7" stroke-linecap="round"/>
      <path d="M24,126 L72,100" stroke="#222" stroke-width="12" stroke-linecap="round"/>
      <path d="M22,138 L80,138" stroke="${C.metal}" stroke-width="5"/>
      <g transform="rotate(-34 128 74)">
        <rect x="112" y="48" width="12" height="52" rx="3" fill="${C.metalDk}" stroke="${C.line}" stroke-width="2"/>
        <rect x="124" y="70" width="18" height="6" fill="${C.metal}"/>
        <rect x="140" y="52" width="10" height="44" rx="3" fill="#2a2a2a" stroke="${C.line}" stroke-width="2"/>
        <rect x="149" y="56" width="8" height="36" rx="3" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      </g>
      ${person({ head: [30, 98], sh: [44, 104], hp: [70, 118], armB: [[60, 124], [72, 128]], armF: [[58, 126], [70, 130]], legB: [[92, 88], [114, 96]], legF: [[88, 84], [108, 90]] })}`) },

  polea: { label: 'Polea', svg: () => frame(`
      <rect x="14" y="14" width="16" height="128" rx="4" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="170" y="14" width="16" height="128" rx="4" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="14" y="10" width="172" height="10" rx="4" fill="${C.metalDk}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="38" cy="30" r="7" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="162" cy="30" r="7" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      <path d="M40,34 L94,90 M160,34 L106,90" stroke="#bbb" stroke-width="1.6"/>
      ${person({ head: [100, 38], sh: [100, 58], hp: [100, 98], armB: [[120, 74], [106, 90]], armF: [[80, 74], [94, 90]], legB: [[106, 120], [110, 138]], legF: [[94, 120], [90, 138]] })}
      <rect x="93" y="86" width="14" height="6" rx="3" fill="#222"/>`) },

  mancuerna: { label: 'Mancuernas', svg: () => frame(`
      ${dumbbell(40, 128, -10)}${dumbbell(166, 30, 20)}
      ${person({ head: [100, 40], sh: [100, 60], hp: [100, 100], armB: [[84, 82], [82, 106]], armF: [[118, 82], [122, 62]], legB: [[94, 120], [90, 138]], legF: [[106, 120], [110, 138]] })}
      ${dumbbell(82, 110, 0)}${dumbbell(122, 58, 0)}`) },

  barra: { label: 'Barra', svg: () => frame(`
      ${person({ head: [100, 44], sh: [100, 62], hp: [100, 102], armB: [[80, 50], [72, 28]], armF: [[120, 50], [128, 28]], legB: [[94, 122], [90, 138]], legF: [[106, 122], [110, 138]] })}
      <rect x="22" y="25" width="156" height="5" rx="2" fill="${C.metal}" stroke="${C.line}" stroke-width="1"/>
      <rect x="28" y="8" width="12" height="40" rx="3" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      <rect x="40" y="14" width="7" height="28" rx="2" fill="#2a2a2a"/>
      <rect x="160" y="8" width="12" height="40" rx="3" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      <rect x="153" y="14" width="7" height="28" rx="2" fill="#2a2a2a"/>`) },

  smith: { label: 'Smith', svg: () => frame(`
      <rect x="34" y="10" width="10" height="132" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="156" y="10" width="10" height="132" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="30" y="6" width="140" height="8" rx="3" fill="${C.metalDk}" stroke="${C.line}" stroke-width="2"/>
      ${person({ head: [100, 54], sh: [100, 74], hp: [100, 108], armB: [[118, 76], [122, 62]], armF: [[82, 76], [78, 62]], legB: [[120, 112], [114, 138]], legF: [[80, 112], [86, 138]] })}
      <rect x="20" y="59" width="160" height="5" fill="#cfd3d8" stroke="${C.line}" stroke-width="1"/>
      <rect x="22" y="46" width="10" height="30" rx="3" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>
      <rect x="168" y="46" width="10" height="30" rx="3" fill="${C.shirt}" stroke="${C.line}" stroke-width="2"/>`) },

  corporal: { label: 'Peso corporal', svg: () => frame(`
      <rect x="30" y="18" width="8" height="124" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="162" y="18" width="8" height="124" fill="${C.metal}" stroke="${C.line}" stroke-width="2"/>
      <rect x="28" y="16" width="144" height="7" rx="3" fill="#cfd3d8" stroke="${C.line}" stroke-width="1.5"/>
      ${person({ head: [100, 42], sh: [100, 60], hp: [100, 100], armB: [[126, 44], [120, 22]], armF: [[74, 44], [80, 22]], legB: [[106, 122], [114, 132]], legF: [[96, 122], [100, 136]] })}`) },

  kettlebell: { label: 'Kettlebell', svg: () => frame(`
      ${person({ head: [134, 54], sh: [120, 66], hp: [88, 92], armB: [[122, 92], [122, 110]], armF: [[118, 90], [118, 110]], legB: [[84, 118], [80, 138]], legF: [[98, 116], [100, 138]] })}
      <path d="M112,114 q8,-12 16,0" fill="none" stroke="${C.line}" stroke-width="4"/>
      <circle cx="120" cy="124" r="11" fill="${C.shirt}" stroke="${C.line}" stroke-width="2.5"/>`) },

  cardio: { label: 'Cardio', svg: () => frame(`
      <path d="M20,132 L170,132" stroke="#2a2a2a" stroke-width="12" stroke-linecap="round"/>
      <path d="M22,138 L170,138" stroke="${C.metal}" stroke-width="4"/>
      <path d="M160,130 L150,60" stroke="${C.metal}" stroke-width="6" stroke-linecap="round"/>
      <rect x="138" y="46" width="30" height="16" rx="4" fill="${C.metalDk}" stroke="${C.line}" stroke-width="2"/>
      <rect x="143" y="51" width="20" height="6" fill="${C.shirt}"/>
      ${person({ head: [104, 36], sh: [100, 56], hp: [94, 92], armB: [[112, 74], [124, 66]], armF: [[86, 72], [94, 86]], legB: [[84, 110], [68, 116]], legF: [[110, 106], [104, 124]] })}`) },
};

/* =========================================================
   3) DATOS
   Estructura:
   - days:     [ {id, name, cover, off} ] → tus rutinas, en orden. off = la quitaste
               (queda oculta, para no perder su historial y poder recuperarla)
   - routines: { pecho: [ {id, name, equip, mode} ], ... } → ejercicios de cada una
   - sessions: [ {id, day, date:'2026-11-24', entries:[ {exId, name, equip, mode, sets:[{w, r}]} ]} ]
   Guardamos el nombre/equipo también dentro de cada sesión:
   así, si después borrás el ejercicio de la rutina, tu
   historial no se rompe.
   ========================================================= */
// Con estas arranca cada persona; después cada una las cambia a gusto
const DEFAULT_DAYS = [
  { id: 'pecho', name: 'Pecho' },
  { id: 'espalda', name: 'Espalda' },
  { id: 'piernas', name: 'Piernas' },
  { id: 'mix1', name: 'Mix 1' },
  { id: 'mix2', name: 'Mix 2' },
];
const uid = () => Math.random().toString(36).slice(2, 10);
const ex = (name, equip, mode = 'total') => ({ id: uid(), name, equip, mode });

// Rutina inicial: con esto arranca cada cuenta nueva, y después cada persona la cambia.
// Son solo los ejercicios: sin pesos, repeticiones ni series.
// [nombre, equipo, 'lado' si se anota por lado, peso de la barra]
const START = {
  pecho: [
    ['Press banca plano', 'barra', 'lado', '20'],
    ['Press inclinado', 'mancuerna', 'lado'],
    ['Mariposa', 'maquina'],
    ['Press militar (Hombro)', 'maquina', 'lado'],
    ['Vuelos laterales', 'mancuerna', 'lado'],
    ['Tricep Pushdown (Agarre de barra)', 'polea'],
    ['Tricep Long Head', 'polea'],
  ],
  espalda: [
    ['Jalón al pecho', 'polea'],
    ['Máquina de palanca / jalón dorsal', 'maquina', 'lado'],
    ['Remo', 'polea'],
    ['Unilaterales', 'maquina'],
    ['Pull Face', 'polea'],
    ['Martillo', 'mancuerna', 'lado'],
    ['Spider Curl', 'barra'],
  ],
  piernas: [
    ['Aductores', 'maquina'],
    ['Gemelos', 'maquina'],
    ['Sentadilla en Hack', 'maquina'],
    ['Prensa', 'prensa'],
    ['Camilla De Cuádriceps', 'maquina'],
    ['Camilla De Izquios Acostado', 'maquina'],
    ['Camilla De Izquios Sentado', 'maquina'],
  ],
  mix1: [
    ['Press Inclinado', 'barra', 'lado', '15'],
    ['Remo Con Agarre Abierto', 'polea'],
    ['Jalón Al Pecho (Agarre Cerrado)', 'polea'],
    ['Apertura', 'polea'],
    ['Vuelos Laterales Sentado', 'mancuerna', 'lado'],
    ['Tricep Con Barra W', 'barra'],
    ['Bicep Sentado', 'mancuerna', 'lado'],
  ],
  mix2: [
    ['Kettlebell swing', 'kettlebell'],
    ['Abdominales en polea', 'polea'],
    ['Cinta', 'cardio'],
  ],
};
// El id es fijo (pecho-1, pecho-2...) y no al azar: así es el mismo en todos tus dispositivos
const DEFAULT_ROUTINES = Object.fromEntries(Object.entries(START).map(([day, rows]) => [day,
  rows.map(([name, equip, mode = 'total', bar], i) => ({ id: `${day}-${i + 1}`, name, equip, mode, ...(bar && { bar }) }))]));

// Los ejercicios de ejemplo que traía antes la página. Solo sirven para reconocer las
// rutinas que nadie tocó y pasarlas a la inicial nueva.
const OLD_START = {
  pecho: 'Press banca plano|barra|total,Press inclinado|mancuerna|lado,Chest press|maquina|total,Cruce de poleas|polea|total,Fondos|corporal|total',
  espalda: 'Dominadas|corporal|total,Jalón al pecho|polea|total,Remo con barra|barra|total,Remo con mancuerna|mancuerna|lado',
  piernas: 'Sentadilla en Smith|smith|lado,Prensa 45°|prensa|lado,Extensión de cuádriceps|maquina|total,Curl femoral|maquina|total',
  mix1: 'Press militar|barra|total,Elevaciones laterales|mancuerna|lado,Curl de bíceps|mancuerna|lado,Tríceps en polea|polea|total',
};
const untouched = (day, list) => OLD_START[day] === list.map(e => `${e.name}|${e.equip}|${e.mode}`).join() && !list.some(e => Number(e.bar));

const VERSION = 11; // se ve al pie: sirve para saber si un dispositivo tiene la última versión
const KEY = 'ironlog-v1';           // datos "sin cuenta" (invitado)
const MODE_KEY = 'ironlog-mode';     // recuerda si elegiste "usar sin cuenta"

/* ---------- Validación ----------
   Nunca confiamos a ciegas en datos guardados (nube o navegador): pueden venir
   dañados o manipulados. Copiamos SOLO los campos conocidos y con el formato
   esperado; todo lo demás se descarta antes de llegar a la pantalla. */
const okId = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
const okNum = v => /^\d{0,6}(\.\d*)?$/.test(String(v ?? '')) ? String(v ?? '') : '';
const okText = v => String(v ?? '').slice(0, 60) || 'Sin nombre';
const okEquip = v => Object.hasOwn(EQUIP, v) ? v : 'maquina';
const okMode = v => v === 'lado' ? 'lado' : 'total';
const okTrack = v => v === 'tiempo' || v === 'series' ? v : undefined;
const okDay = d => ({ id: d.id, name: okText(d.name).slice(0, 24), cover: Object.hasOwn(EQUIP, d.cover) ? d.cover : undefined, off: d.off === true || undefined });
const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];

const okExercise = r => ({ id: r.id, name: okText(r.name), equip: okEquip(r.equip), mode: okMode(r.mode),
  track: okTrack(r.track), bar: r.bar === undefined ? undefined : okNum(r.bar) });
const okEntry = e => ({ exId: e.exId, name: okText(e.name), equip: okEquip(e.equip), mode: okMode(e.mode),
  track: okTrack(e.track), bar: e.bar === undefined ? undefined : okNum(e.bar),
  sets: list(e.sets).map(s => e.track === 'tiempo'
    ? { t: okNum(s.t), u: s.u === 'h' ? 'h' : 'min', inc: okNum(s.inc), vel: okNum(s.vel) }
    : { w: okNum(s.w), r: okNum(s.r) }) });

// upgrade = cambiar las rutinas de ejemplo viejas (sin tocar y sin entrenamientos) por la inicial
function normalize(d, upgrade = true) {
  const out = { days: [], routines: {}, sessions: [] };
  // Cuentas de antes de esta función no tienen "days": usan las 5 de siempre
  const days = list(d?.days).filter(x => okId(x.id));
  const seen = new Set();
  out.days = (days.length ? days : DEFAULT_DAYS).map(okDay).filter(x => !seen.has(x.id) && seen.add(x.id));
  // Ejercicios cuya rutina no está en la lista (ej: dos dispositivos editaron a la vez):
  // la mostramos entre las quitadas en vez de perderla
  Object.keys(d?.routines || {}).filter(id => okId(id) && !seen.has(id)).forEach(id =>
    out.days.push({ id, name: DEFAULT_DAYS.find(x => x.id === id)?.name ?? 'Rutina recuperada', off: true }));
  if (out.days.every(x => x.off)) out.days[0].off = undefined; // siempre queda al menos una
  out.days.forEach(x => {
    const r = d?.routines?.[x.id];
    out.routines[x.id] = Array.isArray(r) ? list(r).filter(e => okId(e.id)).map(okExercise) : structuredClone(DEFAULT_ROUTINES[x.id] ?? []);
  });
  out.sessions = list(d?.sessions)
    .filter(s => okId(s.id) && out.days.some(x => x.id === s.day) && /^\d{4}-\d{2}-\d{2}$/.test(s.date))
    .map(s => ({ id: s.id, day: s.day, date: s.date, entries: list(s.entries).filter(e => okId(e.exId)).map(okEntry) }));
  if (upgrade) Object.keys(OLD_START).forEach(day => {
    if (out.routines[day] && untouched(day, out.routines[day]) && !out.sessions.some(s => s.day === day)) {
      out.routines[day] = structuredClone(DEFAULT_ROUTINES[day]);
    }
  });
  return out;
}
function load(key = KEY) {
  try {
    const d = JSON.parse(localStorage.getItem(key));
    if (d && d.routines && d.sessions) return normalize(d);
  } catch (e) { /* si el JSON está roto, arrancamos de cero */ }
  return normalize({});
}
let db = load();

// Guardar:
//  - sin cuenta → en este navegador
//  - con cuenta → en la nube, y SOLO lo que cambió (ver diffFromCloud)
function save() {
  if (auth.status === 'in') window.cloud.push(diffFromCloud());
  else localStorage.setItem(KEY, JSON.stringify(db));
}

/* ---------- ¿Qué cambió? ----------
   "base" es una foto (en texto) de lo último que sabemos que hay en la nube.
   Comparando tus datos contra esa foto sabemos qué entrenamiento tocaste,
   y subimos únicamente ese. Lo demás ni se menciona: por eso no puede pisar
   lo que anotaste en otro dispositivo. */
let base = { days: '', routines: {}, sessions: {} };
function photo(data) {
  return {
    days: JSON.stringify(data.days),
    routines: Object.fromEntries(Object.entries(data.routines).map(([day, list]) => [day, JSON.stringify(list)])),
    sessions: Object.fromEntries(data.sessions.map(s => [s.id, JSON.stringify(s)])),
  };
}
function diffFromCloud() {
  const now = photo(db);
  const changes = {
    days: now.days !== base.days ? db.days : undefined,
    routines: Object.fromEntries(Object.entries(db.routines).filter(([day]) => now.routines[day] !== base.routines[day])),
    upsert: db.sessions.filter(s => now.sessions[s.id] !== base.sessions[s.id]),
    remove: Object.keys(base.sessions).filter(id => !(id in now.sessions)),
  };
  base = now;
  return structuredClone(changes); // copia: si seguís editando, no altera lo que se está subiendo
}
// Texto con las claves ordenadas. Firestore puede devolver {r,w} donde nosotros
// mandamos {w,r}: son iguales, pero JSON.stringify solo los vería distintos.
const stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);
const sameData = (a, b) => {
  const f = d => stable({ d: d.days, r: d.routines, s: [...d.sessions].sort((x, y) => x.id < y.id ? -1 : 1) });
  return f(a) === f(b);
};

/* ---------- Estado de la sesión (login) ----------
   status: 'loading' → todavía no sabemos si hay alguien conectado
           'out'     → nadie inició sesión
           'in'      → hay un usuario conectado
           'off'     → Firebase no está configurado: modo local
   sync:   'ok' | 'saving' | 'error' → estado del guardado en la nube */
let auth = { status: 'loading', user: null, sync: '', error: '' };
const isGuest = () => localStorage.getItem(MODE_KEY) === 'guest';

// Lo que cloud.js puede usar de esta página
window.app = {
  setAuth(patch) { Object.assign(auth, patch); patch.status ? rerender(false) : paintAuth(); },
  guestData: () => load(KEY),
  toast: msg => toast(msg),
  // Llega cada vez que hay novedades en la nube: al entrar, cuando guardás vos
  // y cuando guardás desde otro dispositivo
  cloudData(user, data, sync) {
    const first = auth.status !== 'in';
    const next = normalize(data);
    const changed = first || !sameData(db, next);
    auth = { status: 'in', user, sync, error: '' };
    if (!changed) { paintAuth(); return; } // es el eco de nuestro propio guardado
    db = next;
    // La foto es de lo que hay DE VERDAD en la nube (sin el cambio de rutina inicial):
    // así, la próxima vez que guardes algo, la rutina nueva también se sube
    base = photo(normalize(data, false));
    if (first) {
      localStorage.removeItem(MODE_KEY);
      localStorage.removeItem(KEY + '-' + user.uid); // copia que dejaba la versión anterior
      current = route(); rerender();
      return;
    }
    // Si estás a mitad de cargar pesos, no redibujamos: perderías lo que estás escribiendo
    if (current.view === 'day' && draft.dirty) { paintAuth(); return; }
    if (current.view === 'day') buildDraft(draft.day, draft.date);
    rerender(false);
  },
  signedOut() {
    db = load(KEY);
    auth = { status: 'out', user: null, sync: '', error: '' };
    current = route(); rerender();
  },
};
function useGuest() { localStorage.setItem(MODE_KEY, 'guest'); rerender(); }
function logout() {
  if (draft?.dirty && !confirm('Tenés un entrenamiento sin guardar. Si salís, se pierde. ¿Salir igual?')) return;
  if (!confirm(auth.sync === 'ok' ? '¿Cerrar sesión? Tus datos quedan guardados en tu cuenta.'
    : 'Hay cambios que todavía NO se subieron a tu cuenta. Si salís ahora, se pierden. ¿Salir igual?')) return;
  localStorage.removeItem(DRAFT_KEY); // por si es una compu compartida
  if (draft) draft.dirty = false;
  localStorage.removeItem(MODE_KEY);
  window.cloud?.logout();
}
// Plan B: si en 8 segundos Firebase no respondió (sin internet, o abriste el archivo
// con doble clic en vez de un servidor), seguimos en modo local para no trabar la página.
setTimeout(() => {
  if (auth.status === 'loading' && !window.cloud) window.app.setAuth({ status: 'off', error: 'No se pudo cargar el inicio de sesión. Usando modo local.' });
}, 8000);

/* ---------- Utilidades de fechas ---------- */
// Ojo: new Date('2026-11-24') se interpreta en UTC y puede "correrse" un día.
// Por eso armamos la fecha a mano en hora local.
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => fmtISO(new Date());
function weekStart(d) { // lunes de esa semana, a las 00:00
  // Sin poner la hora en cero, "lunes" sería lunes a la hora actual (ej: 13:00), y un
  // entrenamiento del lunes (guardado como 00:00) parecería de la semana anterior
  const x = new Date(d); x.setHours(0, 0, 0, 0); const dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow); return x;
}
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtShort = d => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
const fmtLong = s => parseD(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });

/* ---------- Cálculos de peso ---------- */
// "Por lado" = lo que cargás en UN lado (ej: prensa). El total es el doble.
// "bar" = peso de la barra: se suma UNA sola vez, después de duplicar los discos.
const totalKg = (w, mode, bar) => w === '' ? 0 : (Number(w) || 0) * (mode === 'lado' ? 2 : 1) + (Number(bar) || 0);

/* Dos formas de anotar un ejercicio (e.track):
     'series' → peso y repeticiones:          { w, r }
     'tiempo' → cardio, ej. caminar en cinta: { t, u: 'min'|'h', inc, vel }
   Lo guardado antes de que existiera esta opción no tiene track: son series. */
const isTime = e => e.track === 'tiempo';
const mins = st => (Number(st.t) || 0) * (st.u === 'h' ? 60 : 1);
const sessionVolume = s => s.entries.reduce((a, e) => isTime(e) ? a : a + e.sets.reduce((b, st) => b + totalKg(st.w, e.mode, e.bar) * (Number(st.r) || 0), 0), 0);
const sessionMins = s => s.entries.reduce((a, e) => isTime(e) ? a + bestOf(e) : a, 0);
// El número que resume un ejercicio: minutos totales, o el peso más alto
const bestOf = e => isTime(e) ? e.sets.reduce((a, st) => a + mins(st), 0)
  : Math.max(0, ...e.sets.map(st => totalKg(st.w, e.mode, e.bar)));

/* ---------- Números con coma ----------
   En Argentina escribimos 7,5 pero JavaScript solo entiende 7.5.
   Guardamos con punto (para poder calcular) y mostramos con coma. */
const cleanNum = v => { const [a, ...b] = String(v).replace(/,/g, '.').replace(/[^\d.]/g, '').split('.'); return b.length ? a + '.' + b.join('') : a; };
const comma = v => String(v ?? '').replace('.', ',');
const fmtN = n => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });
const fmtMins = m => m < 60 ? `${fmtN(m)} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${fmtN(m % 60)} min` : ''}`;
const bestText = e => isTime(e) ? fmtMins(bestOf(e)) : `${fmtN(bestOf(e))} kg`;

// Las series de un ejercicio en palabras (lo usan la semana, el calendario y el progreso)
function setsText(e) {
  if (isTime(e)) return e.sets.map(st => [`${comma(st.t)} ${st.u === 'h' ? 'h' : 'min'}`,
    st.vel && `${comma(st.vel)} km/h`, st.inc && `${comma(st.inc)}% inclinación`].filter(Boolean).join(', ')).join(' · ');
  const list = e.sets.map(st => st.w === '' ? `${st.r} reps` : `${comma(st.w)} ${e.mode === 'lado' ? 'kg/lado' : 'kg'} × ${st.r || 0}`).join(' · ');
  return Number(e.bar) ? `${list} (+ barra ${comma(e.bar)} kg)` : list;
}
// Nombre actual del ejercicio: si lo renombraste, el historial también muestra el nuevo
const exName = e => Object.values(db.routines).flat().find(r => r.id === e.exId)?.name ?? e.name;
// Las rutinas visibles (sin las que quitaste)
const activeDays = () => db.days.filter(d => !d.off);
// Ojo: el nombre lo escribe cada persona → en HTML va siempre con esc()
const dayName = id => db.days.find(d => d.id === id)?.name ?? id;

// Escapamos texto del usuario antes de meterlo en HTML (evita que un "<" rompa la página)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200);
}

/* =========================================================
   4) PANTALLA DE INICIO
   ========================================================= */
let weekOffset = 0; // 0 = semana actual, -1 = la anterior, etc.

function renderHome() {
  const ws = weekStart(new Date());
  const we = addDays(ws, 6);
  const inWeek = db.sessions.filter(s => { const d = parseD(s.date); return d >= ws && d <= we; });
  const sets = inWeek.reduce((a, s) => a + s.entries.reduce((b, e) => b + e.sets.length, 0), 0);
  const vol = inWeek.reduce((a, s) => a + sessionVolume(s), 0);
  const days = activeDays();
  const doneTypes = days.filter(d => inWeek.some(s => s.day === d.id)).length;
  const pct = Math.round(doneTypes / days.length * 100);
  // Columnas según cuántas rutinas haya, para que no quede una sola abajo
  const cols = days.length <= 5 ? Math.max(days.length, 3) : days.length === 6 ? 3 : days.length <= 8 ? 4 : 5;
  const last = [...db.sessions].sort((a, b) => b.date.localeCompare(a.date))[0];

  return `
  <header class="hero">
    <div class="eyebrow">Registro de pesos · semana del ${fmtShort(ws)}</div>
    <h1>Más fuerte<br>cada semana</h1>
    <p>Elegí el día de tu rutina, anotá cada serie y mirá cómo sube el peso semana a semana.</p>
    <a class="btn btn-primary" href="#/dia/${nextDay()}">Empezar entrenamiento de ${esc(dayName(nextDay()))} ↗</a>

    <div class="stats">
      <div class="glass stat">
        <div class="big">${db.sessions.length}</div>
        <small>Entrenamientos registrados</small>
      </div>
      <div class="progress-card">
        <div class="progress-head"><span>Progreso de esta semana</span><strong>${pct}%</strong></div>
        <div class="bar"><span style="width:${pct}%"></span></div>
        <div class="mini-grid">
          <div><small>Rutinas</small><b>${doneTypes}/${days.length}</b></div>
          <div><small>Días</small><b>${new Set(inWeek.map(s => s.date)).size}</b></div>
          <div><small>Series</small><b>${sets}</b></div>
          <div><small>Volumen</small><b>${Math.round(vol).toLocaleString('es-AR')} kg</b></div>
        </div>
      </div>
      <div class="glass stat">
        <div class="big">${last ? fmtShort(parseD(last.date)) : '—'}</div>
        <small>${last ? 'Último: ' + esc(dayName(last.day)) : 'Todavía sin registros'}</small>
      </div>
    </div>
  </header>

  <section id="rutinas">
    <div class="sec-head">
      <div><h2>Tus rutinas</h2><p>Accesos directos a cada día de entrenamiento.</p></div>
      <button class="btn btn-ghost" data-click='["openDays"]'>✎ Editar rutinas</button>
    </div>
    <div class="days" style="--cols:${cols}">
      ${days.map((d, i) => {
        const n = db.routines[d.id].length;
        const lastS = db.sessions.filter(s => s.day === d.id).sort((a, b) => b.date.localeCompare(a.date))[0];
        return `<a class="glass day-card" href="#/dia/${d.id}">
          <span class="num">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(d.name)}</h3>
          <small>${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} · ${lastS ? 'último ' + fmtShort(parseD(lastS.date)) : 'sin registros'}</small>
          <div class="ill">${EQUIP[coverOf(d)].svg()}</div>
        </a>`;
      }).join('')}
    </div>
  </section>

  <section id="semana">${renderWeek()}</section>`;
}

// Portada de la rutina: la que elegiste o, si no, la del primer ejercicio
const coverOf = d => d.cover || db.routines[d.id]?.[0]?.equip || 'maquina';

// Sugiere la próxima rutina: la primera que todavía no hiciste esta semana
function nextDay() {
  const ws = weekStart(new Date());
  const done = new Set(db.sessions.filter(s => parseD(s.date) >= ws).map(s => s.day));
  return (activeDays().find(d => !done.has(d.id)) || activeDays()[0]).id;
}

function renderWeek() {
  const ws = addDays(weekStart(new Date()), weekOffset * 7);
  const names = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const t = today();
  const weekSessions = [];
  const cells = names.map((n, i) => {
    const d = addDays(ws, i); const iso = fmtISO(d);
    const ss = db.sessions.filter(s => s.date === iso);
    weekSessions.push(...ss);
    return `<div class="glass wd ${iso === t ? 'today' : ''}">
      <span class="dname">${n}</span><span class="dnum">${d.getDate()}</span>
      ${ss.map(s => `<a class="chip" href="#/dia/${s.day}/${s.date}">${esc(dayName(s.day))}</a>`).join('')}
    </div>`;
  }).join('');

  // Tabla: cada ejercicio hecho en la semana con su mejor peso
  const rows = weekSessions.flatMap(s => s.entries.filter(e => e.sets.length).map(e => {
    return `<tr><td>${fmtShort(parseD(s.date))}</td><td>${esc(dayName(s.day))}</td><td>${esc(exName(e))}</td><td>${setsText(e)}</td><td><b>${bestText(e)}</b></td></tr>`;
  })).join('');

  return `
    <div class="sec-head">
      <div><h2>Registro semanal</h2><p>Qué entrenaste cada día y con cuánto peso. <a href="#/calendario" style="color:var(--ink)">Ver calendario completo →</a></p></div>
      <div class="week-nav">
        <button class="icon-btn" data-click='["week",-1]' aria-label="Semana anterior">‹</button>
        <span>${fmtShort(ws)} – ${fmtShort(addDays(ws, 6))}</span>
        <button class="icon-btn" data-click='["week",1]' aria-label="Semana siguiente">›</button>
      </div>
    </div>
    <div class="week-grid">${cells}</div>
    <div class="glass week-table">
      ${rows ? `<table><thead><tr><th>Fecha</th><th>Rutina</th><th>Ejercicio</th><th>Detalle</th><th>Máximo / tiempo</th></tr></thead><tbody>${rows}</tbody></table>`
             : `<div class="empty">No hay pesos anotados esta semana.</div>`}
    </div>`;
}

/* =========================================================
   5) PANTALLA DE UN DÍA (Pecho, Espalda, ...)
   "draft" es el borrador de la sesión que estás cargando.
   Recién se guarda en db cuando tocás "Guardar".
   ========================================================= */
let draft = null; // {day, date, entries:[...]}

// Ejercicios donde con las reps alcanza (no siempre hay peso)
const NO_WEIGHT_OK = ['corporal', 'cardio'];
// Equipos que tienen una barra para sumar
const BAR_EQUIP = ['barra', 'smith'];
const hasBar = e => !isTime(e) && (BAR_EQUIP.includes(e.equip) || Number(e.bar) > 0);
// El cardio arranca por tiempo, salvo que hayas elegido series
const trackOf = r => r.equip === 'cardio' ? (r.track || 'tiempo') : 'series';
const blankSet = track => track === 'tiempo' ? { t: '', u: 'min', inc: '', vel: '' } : { w: '', r: '' };

// Busca la última vez que hiciste ese ejercicio ANTES de la fecha elegida.
// Devuelve { date, entry } o null.
function prevEntry(exId, beforeDate) {
  // Solo cuentan las veces que anotaste algo (si lo salteaste, buscamos la anterior)
  const prev = db.sessions.filter(s => s.date < beforeDate && s.entries.some(e => e.exId === exId && e.sets.length))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return prev ? { date: prev.date, entry: prev.entries.find(e => e.exId === exId) } : null;
}

/* ---------- Borrador automático ----------
   Mientras cargás pesos, lo escrito se copia en este navegador después de cada
   cambio. Si cambiás la fecha, entrás a otra pantalla o se cierra la página,
   al volver sigue ahí. Se borra recién cuando guardás el entrenamiento. */
const DRAFT_KEY = 'ironlog-drafts';
const DRAFT_DAYS = 14; // los borradores más viejos se descartan solos
// Cada cuenta tiene los suyos: en una compu compartida no se mezclan
const draftId = (day, date) => `${auth.user?.uid ?? 'local'}|${day}|${date}`;
function readDrafts() {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
    return Object.fromEntries(Object.entries(all).filter(([, d]) => Array.isArray(d?.entries) && Date.now() - d.at < DRAFT_DAYS * 864e5));
  } catch (e) { return {}; }
}
function writeDrafts(all) {
  try {
    if (Object.keys(all).length) localStorage.setItem(DRAFT_KEY, JSON.stringify(all));
    else localStorage.removeItem(DRAFT_KEY);
  } catch (e) { console.warn('No se pudo guardar el borrador', e); }
}
function stashDraft() {
  if (!draft?.dirty) return;
  writeDrafts({ ...readDrafts(), [draftId(draft.day, draft.date)]: { at: Date.now(), entries: draft.entries } });
}
function dropDraft(day, date) {
  const all = readDrafts();
  delete all[draftId(day, date)];
  writeDrafts(all);
}
// Pone lo que habías escrito encima de la planilla recién armada
function restoreDraft() {
  const saved = readDrafts()[draftId(draft.day, draft.date)];
  if (!saved) return;
  const old = list(saved.entries).filter(e => okId(e.exId)).map(okEntry);
  draft.entries.forEach(e => {
    const o = old.find(x => x.exId === e.exId);
    if (!o) return;
    const track = o.track ?? 'series';
    Object.assign(e, { mode: o.mode, track, bar: o.bar ?? '', sets: o.sets });
  });
  draft.dirty = draft.restored = true;
}
function discardDraft() {
  if (!confirm('¿Descartar lo que cargaste sin guardar?')) return;
  dropDraft(draft.day, draft.date);
  buildDraft(draft.day, draft.date);
  rerender(false);
}

// Cambiar la fecha = "esto que cargué fue otro día": los datos se van con vos
function goDate(day, el) {
  const from = draft.date, to = el.value;
  if (!to) { el.value = from; return; } // fecha a medio escribir: no hacemos nada
  if (to === from) return;
  if (draft.dirty && draft.editing) {
    // Estabas corrigiendo un entrenamiento ya guardado: lo que tocaste es de ESE día.
    // Queda como borrador ahí, y vamos a la otra fecha.
    stashDraft();
    toast('Tus cambios del otro día quedaron como borrador');
  } else if (draft.dirty) {
    const busy = db.sessions.some(s => s.day === day && s.date === to) || readDrafts()[draftId(day, to)];
    if (busy && !confirm(`Ya hay datos de ${dayName(day)} el ${fmtLong(to)}. ¿Reemplazarlos por lo que acabás de cargar? (No se guarda hasta que toques el botón)`)) {
      el.value = from; return;
    }
    dropDraft(day, from);
    draft.date = to;
    stashDraft(); // al abrir la fecha nueva, restoreDraft lo vuelve a poner
    toast('Fecha cambiada. Tus datos siguen acá');
  }
  location.hash = `#/dia/${day}/${to}`;
}

function buildDraft(day, date) {
  const existing = db.sessions.find(s => s.day === day && s.date === date);
  const routine = db.routines[day];
  let fromDate = null; // última vez que hiciste esta rutina
  const entries = routine.map(r => {
    const old = existing?.entries.find(e => e.exId === r.id);
    const common = { exId: r.id, name: r.name, equip: r.equip, mode: r.mode, track: trackOf(r), bar: r.bar ?? '' };
    // Caso 1: ya había sesión ESE día → la mostramos tal cual para editarla
    if (old?.sets.length) {
      return { ...common, mode: old.mode, track: old.track ?? 'series', bar: old.bar ?? '',
               equip: isTime(old) ? old.equip : r.equip, sets: structuredClone(old.sets) };
    }
    // Caso 2: día nuevo → los mismos ejercicios de tu rutina, con la planilla limpia:
    // una sola serie, sin peso ni repeticiones. Lo de la última vez queda guardado
    // aparte (last), por si querés cargarlo con un botón.
    const prev = existing ? null : prevEntry(r.id, date);
    if (prev && (!fromDate || prev.date > fromDate)) fromDate = prev.date;
    return { ...common, sets: [blankSet(common.track)], last: prev?.entry };
  });
  draft = { day, date, entries, editing: !!existing, fromDate };
  restoreDraft();
}

function lastTime(exId, beforeDate) {
  const p = prevEntry(exId, beforeDate);
  if (!p) return '';
  return `Última vez (${fmtShort(parseD(p.date))}): ${esc(setsText(p.entry))}`;
}

// Carga lo de la última vez. Solo en ejercicios sin tocar: nunca pisa lo que escribiste.
const isBlank = e => e.sets.every(s => isTime(e) ? !s.t && !s.inc && !s.vel : !s.w && !s.r);
// Si cambiaste de "total" a "por lado" (o de series a tiempo), lo viejo no sirve para copiar
const canCopy = e => e.last && isBlank(e) && (e.last.track ?? 'series') === e.track && e.last.mode === e.mode;
function copyWeights(i) {
  const list = i === undefined ? draft.entries : [draft.entries[i]];
  draft.dirty = true;
  list.filter(canCopy).forEach(e => { e.sets = structuredClone(e.last.sets); });
  rerender(false);
}

/* ---------- Volver a la rutina inicial ----------
   Cambia solo la LISTA de ejercicios de este día. Los entrenamientos guardados no se tocan. */
const sign = l => l.map(e => `${e.name}|${e.equip}`).join();
// true = no hay nada para ofrecer (ya la tenés, o es una rutina que creaste vos)
const isStart = day => !DEFAULT_ROUTINES[day] || sign(DEFAULT_ROUTINES[day]) === sign(db.routines[day]);
function useStart() {
  const { day, date } = draft;
  if (!confirm(`¿Reemplazar los ejercicios de ${dayName(day)} por los de la rutina inicial? Tu historial se conserva.`)) return;
  const mine = db.routines[day];
  db.routines[day] = structuredClone(DEFAULT_ROUTINES[day]).map(n => {
    // Si ya tenías ese ejercicio, conserva su id: así sigue unido a su historial
    const same = mine.find(e => e.name === n.name && e.equip === n.equip);
    return same ? { ...n, id: same.id } : n;
  });
  stashDraft(); // lo que hayas escrito en ejercicios que siguen estando no se pierde
  save(); buildDraft(day, date); rerender(false); toast('Rutina inicial cargada');
}

function renderDay(day) {
  const d = db.days.find(x => x.id === day);
  const hist = db.sessions.filter(s => s.day === day).sort((a, b) => b.date.localeCompare(a.date));

  // Agrupamos el historial por semana
  let lastWeek = '';
  const histHTML = hist.map(s => {
    const wk = fmtShort(weekStart(parseD(s.date)));
    const label = wk !== lastWeek ? `<div class="week-label">Semana del ${wk}</div>` : '';
    lastWeek = wk;
    return `${label}<div class="glass h-item">
      <div><b style="text-transform:capitalize">${fmtLong(s.date)}</b>
      <small>${s.entries.filter(e => e.sets.length).length} ejercicios · ${Math.round(sessionVolume(s)).toLocaleString('es-AR')} kg de volumen${sessionMins(s) ? ` · ${fmtMins(sessionMins(s))} de cardio` : ''}</small></div>
      <div class="det-acts">
        <a class="btn btn-ghost btn-sm" href="#/dia/${day}/${s.date}">Ver / editar</a>
        <button class="btn btn-ghost btn-sm" data-click='["openMove","${esc(s.id)}","copy"]'>Copiar</button>
        <button class="btn btn-ghost btn-sm" data-click='["openMove","${esc(s.id)}","move"]'>Mover</button>
        <button class="icon-btn danger" data-click='["deleteSession","${esc(s.id)}"]' aria-label="Borrar sesión">×</button>
      </div></div>`;
  }).join('');

  return `
  <div class="day-hero">
    <div>
      <div class="eyebrow">Día de entrenamiento</div>
      <h1>${esc(d.name)}</h1>
    </div>
    <div class="glass date-box">
      <label for="dateIn">¿Qué día lo hiciste?</label>
      <input type="date" id="dateIn" value="${draft.date}" data-change='["goDate","${day}"]'>
      <span class="status">${draft.editing ? '✎ Editando sesión guardada' : '+ Nueva sesión'}</span>
    </div>
  </div>

  <div class="sec-head">
    <div><h2>Rutina</h2><p>Queda guardada sola: la próxima vez vas a encontrar estos mismos ejercicios.</p></div>
    <div class="det-acts">
      ${isStart(day) ? '' : `<button class="btn btn-ghost" data-click='["useStart"]'>↺ Usar rutina inicial</button>`}
      <button class="btn btn-ghost" data-click='["openModal",null]'>+ Agregar ejercicio</button>
    </div>
  </div>

  ${draft.restored ? `<div class="glass banner">
    <div><b>Tenés datos sin guardar</b>
    <small>Recuperamos lo que habías cargado. Tocá "${draft.editing ? 'Actualizar' : 'Guardar'} entrenamiento" para que quede en tu historial.</small></div>
    <button class="btn btn-ghost btn-sm" data-click='["discardDraft"]'>Descartar</button>
  </div>` : draft.fromDate ? `<div class="glass banner">
    <div><b>Mismos ejercicios que el ${fmtShort(parseD(draft.fromDate))}</b>
    <small>Todo arranca en cero. Debajo de cada ejercicio ves lo que hiciste la última vez.</small></div>
        <button class="btn btn-ghost btn-sm" data-click='["copyAll"]'>↺ Cargar lo de la última vez</button>
  </div>` : ''}

  <div class="ex-list">
    ${draft.entries.length ? draft.entries.map((e, i) => renderEx(e, i)).join('') : `<div class="glass empty">Tu rutina está vacía. Agregá tu primer ejercicio.</div>`}
  </div>

  <div class="glass save-bar">
    <span style="font-size:var(--fs-sm)">${draft.entries.length} ejercicios · <span style="text-transform:capitalize">${fmtLong(draft.date)}</span></span>
    <button class="btn btn-primary" data-click='["saveSession"]'>${draft.editing ? 'Actualizar' : 'Guardar'} entrenamiento ↗</button>
  </div>

  <section>
    <div class="sec-head"><div><h2>Historial de ${esc(d.name)}</h2><p>Tus sesiones anteriores, agrupadas por semana.</p></div></div>
    <div class="history">${histHTML || '<div class="glass empty">Todavía no guardaste ninguna sesión de este día.</div>'}</div>
  </section>`;
}

// Un campo numérico. Es type="text" a propósito: type="number" rechaza la coma
// según el idioma del navegador. inputmode abre igual el teclado numérico en el celular.
function numField(i, j, k, unit, label) {
  const st = draft.entries[i].sets[j];
  return `<label class="field"><input type="text" inputmode="${k === 'r' ? 'numeric' : 'decimal'}" autocomplete="off" value="${esc(comma(st[k]))}" placeholder="0"
    data-input='["setVal",${i},${j},"${k}"]' aria-label="${label} ${j + 1}">${unit}</label>`;
}
const totalText = (e, st) => st.w !== '' && (e.mode === 'lado' || Number(e.bar)) ? `= ${fmtN(totalKg(st.w, e.mode, e.bar))} kg` : '';
const segBtn = (on, click, text) => `<button class="${on ? 'on' : ''}" aria-pressed="${!!on}" data-click='${click}'>${text}</button>`;

function renderEx(e, i) {
  const lado = e.mode === 'lado', time = isTime(e);
  const del = j => `<button class="icon-btn danger" data-click='["removeSet",${i},${j}]' aria-label="Quitar ${time ? 'tramo' : 'serie'}">−</button>`;
  return `<article class="glass ex">
    <div class="ill">${EQUIP[e.equip].svg()}</div>
    <div>
      <div class="ex-top">
        <div><h3>${esc(e.name)}</h3><span class="tag">${EQUIP[e.equip].label}</span></div>
        <div class="ex-actions">
          <button class="icon-btn" data-click='["openModal",${i}]' aria-label="Editar nombre y portada" title="Editar nombre y portada">✎</button>
          <button class="icon-btn" data-click='["moveEx",${i},-1]' aria-label="Subir">↑</button>
          <button class="icon-btn" data-click='["moveEx",${i},1]' aria-label="Bajar">↓</button>
          <button class="icon-btn danger" data-click='["removeEx",${i}]' aria-label="Quitar de la rutina">×</button>
        </div>
      </div>
      <div class="hint">${lastTime(e.exId, draft.date)}
        ${canCopy(e) ? `<button class="link-btn" data-click='["copyWeights",${i}]'>↺ cargar lo mismo</button>` : ''}</div>
      <div class="opts">
        ${e.equip === 'cardio' ? `<div class="seg" role="group" aria-label="Cómo anotar el cardio">
          ${segBtn(time, `["setTrack",${i},"tiempo"]`, 'Tiempo')}${segBtn(!time, `["setTrack",${i},"series"]`, 'Series y peso')}</div>` : ''}
        ${time ? '' : `<div class="seg" role="group" aria-label="Tipo de peso">
          ${segBtn(!lado, `["setMode",${i},"total"]`, 'Peso total')}${segBtn(lado, `["setMode",${i},"lado"]`, 'Por lado')}</div>`}
        ${hasBar(e) ? `<div class="bar-opt"><span>Barra</span>
          <div class="seg" role="group" aria-label="Peso de la barra" id="bar-${i}">
            ${['', '10', '15', '20'].map(b => `<button data-bar="${b}" class="${(Number(e.bar) || '') == b ? 'on' : ''}" data-click='["setBar",${i},"${b}",true]'>${b ? b + ' kg' : 'No sumar'}</button>`).join('')}</div>
          <label class="field"><input type="text" inputmode="decimal" autocomplete="off" id="barIn-${i}" value="${esc(comma(e.bar))}" placeholder="Otro"
            data-input='["typeBar",${i}]' data-change='["save"]' aria-label="Otro peso de barra"><span>kg</span></label></div>` : ''}
      </div>
      <div class="sets">
        ${e.sets.map((st, j) => time ? `
        <div class="set-row cardio">
          <span class="n">${j + 1}</span>
          ${numField(i, j, 't', `<select data-change='["setUnit",${i},${j}]' aria-label="Unidad de tiempo">
            <option value="min" ${st.u !== 'h' ? 'selected' : ''}>min</option><option value="h" ${st.u === 'h' ? 'selected' : ''}>horas</option></select>`, 'Tiempo del tramo')}
          ${numField(i, j, 'vel', '<span>km/h</span>', 'Velocidad del tramo')}
          ${numField(i, j, 'inc', '<span>% incl.</span>', 'Inclinación del tramo')}
          ${del(j)}
        </div>` : `
        <div class="set-row">
          <span class="n">${j + 1}</span>
          ${numField(i, j, 'w', `<span>${lado ? 'kg/lado' : 'kg'}</span>`, 'Peso serie')}
          ${numField(i, j, 'r', '<span>reps</span>', 'Repeticiones serie')}
          <span class="total" id="tot-${i}-${j}">${totalText(e, st)}</span>
          ${del(j)}
        </div>`).join('')}
        ${time ? '<small class="tag">Velocidad e inclinación son opcionales.</small>' : ''}
        <button class="btn btn-ghost btn-sm add-set" data-click='["addSet",${i}]'>+ ${time ? 'Tramo' : 'Serie'}</button>
      </div>
    </div>
  </article>`;
}

/* ---------- Acciones sobre el borrador ---------- */
// draft.dirty = "hay cosas escritas sin guardar": evita que la sincronización las borre
function setVal(i, j, k, input) {
  draft.dirty = true;
  const v = k === 'r' ? input.value.replace(/\D/g, '') : cleanNum(input.value);
  if (input.value !== comma(v)) input.value = comma(v); // "7.5" pasa a "7,5" y las letras se descartan
  draft.entries[i].sets[j][k] = v;
  if (k === 'w') paintTotals(i);
}
// Actualizamos solo los "= X kg" sin redibujar todo (si redibujáramos, perderías el foco del input)
function paintTotals(i) {
  const e = draft.entries[i];
  e.sets.forEach((st, j) => { document.getElementById(`tot-${i}-${j}`).textContent = totalText(e, st); });
}
const routineOf = i => db.routines[draft.day].find(x => x.id === draft.entries[i].exId);

function setUnit(i, j, u) { draft.dirty = true; draft.entries[i].sets[j].u = u; }
// Peso de la barra: queda recordado en la rutina para la próxima vez
function setBar(i, v, fromButton) {
  draft.dirty = true;
  const bar = cleanNum(v), e = draft.entries[i], r = routineOf(i), input = document.getElementById(`barIn-${i}`);
  e.bar = bar;
  if (r) r.bar = bar;
  input.value = comma(bar);
  document.querySelectorAll(`#bar-${i} button`).forEach(b => b.classList.toggle('on', b.dataset.bar == (Number(bar) || '')));
  paintTotals(i);
  if (fromButton) save(); // al escribir a mano se guarda recién al salir del campo
}
// Pasar de tiempo a series (o al revés) sin perder lo que ya habías escrito en el otro
function changeTrack(e, track) {
  if (e.track === track) return;
  [e.sets, e.alt] = [e.alt || [blankSet(track)], e.sets];
  e.track = track;
}
function setTrack(i, track) {
  draft.dirty = true;
  changeTrack(draft.entries[i], track);
  const r = routineOf(i);
  if (r) { r.track = track; save(); }
  rerender(false);
}
function addSet(i) {
  draft.dirty = true;
  const e = draft.entries[i], prev = e.sets.at(-1);
  // copia la serie anterior: casi siempre repetís
  e.sets.push(prev ? { ...prev } : blankSet(e.track));
  rerender(false);
}
function removeSet(i, j) { draft.dirty = true; draft.entries[i].sets.splice(j, 1); rerender(false); }
function setMode(i, m) {
  draft.dirty = true;
  draft.entries[i].mode = m;
  const r = routineOf(i);
  if (r) { r.mode = m; save(); } // recordamos tu preferencia para la próxima vez
  rerender(false);
}
function moveEx(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= draft.entries.length) return;
  [draft.entries[i], draft.entries[j]] = [draft.entries[j], draft.entries[i]];
  // Ordenamos la rutina por id y no por posición: pudo haber cambiado desde otro dispositivo
  const pos = id => { const k = draft.entries.findIndex(e => e.exId === id); return k < 0 ? Infinity : k; };
  db.routines[draft.day].sort((a, b) => { const x = pos(a.id), y = pos(b.id); return x === y ? 0 : x - y; });
  save(); rerender(false);
}
function removeEx(i) {
  if (!confirm(`¿Quitar "${draft.entries[i].name}" de la rutina de ${dayName(draft.day)}? (El historial se conserva)`)) return;
  const id = draft.entries[i].exId;
  db.routines[draft.day] = db.routines[draft.day].filter(x => x.id !== id);
  draft.entries.splice(i, 1); save(); rerender(false);
}
function saveSession() {
  // Qué series guardamos:
  // - Con peso cargado → siempre.
  // - Sin peso → solo en peso corporal / cardio (ahí las reps solas tienen sentido).
  // Así, si salteaste un ejercicio y solo quedaron las reps precargadas, no se guarda "basura".
  // En cardio por tiempo hace falta el tiempo; velocidad e inclinación son opcionales.
  const noTime = draft.entries.find(e => isTime(e) && e.sets.some(s => !Number(s.t) && (s.vel || s.inc)));
  if (noTime) { toast(`Te falta poner el tiempo en "${noTime.name}"`); return; }
  const num = v => v === '' || v === undefined ? '' : String(Number(v) || 0); // "7." → "7"
  const entries = draft.entries.map(e => ({
    exId: e.exId, name: e.name, equip: e.equip, mode: e.mode, track: e.track, bar: hasBar(e) ? num(e.bar) : '',
    // Elegimos campo por campo: así no se cuela nada que no sea un dato real
    sets: isTime(e)
      ? e.sets.filter(s => Number(s.t)).map(s => ({ t: num(s.t), u: s.u, inc: num(s.inc), vel: num(s.vel) }))
      : e.sets.filter(s => s.w !== '' || (NO_WEIGHT_OK.includes(e.equip) && s.r !== '')).map(s => ({ w: num(s.w), r: s.r }))
  }));
  if (!entries.some(e => e.sets.length)) { toast('Cargá al menos una serie o un tiempo antes de guardar'); return; }
  const idx = db.sessions.findIndex(s => s.day === draft.day && s.date === draft.date);
  // Si editás un día viejo, conservamos los ejercicios que ya quitaste de la rutina
  if (idx >= 0) entries.push(...db.sessions[idx].entries.filter(o => o.sets.length && !entries.some(e => e.exId === o.exId)));
  const session = { id: idx >= 0 ? db.sessions[idx].id : `${draft.day}_${draft.date}`, day: draft.day, date: draft.date, entries };
  if (idx >= 0) db.sessions[idx] = session; else db.sessions.push(session);
  save(); draft.editing = true; draft.dirty = draft.restored = false;
  dropDraft(draft.day, draft.date);
  toast('¡Entrenamiento guardado! 💪'); rerender(false);
}
/* ---------- Mover o copiar un entrenamiento guardado a otra fecha ----------
   Las dos cosas usan la misma ventana; moveMode dice cuál elegiste. */
let moveId = null, moveMode = 'move';
function openMove(id, mode) {
  const s = db.sessions.find(x => x.id === id);
  if (!s) return;
  const copy = mode === 'copy';
  moveId = id; moveMode = mode;
  $('moveTitle').textContent = copy ? 'Copiar entrenamiento' : 'Mover entrenamiento';
  $('moveLabel').textContent = copy ? '¿A qué día lo copiás?' : '¿Qué día lo hiciste?';
  $('moveOk').textContent = copy ? 'Copiar' : 'Mover';
  $('moveInfo').textContent = `${dayName(s.day)} · ${fmtLong(s.date)}`;
  $('moveDate').value = copy ? today() : s.date; // lo más común es copiar algo viejo a hoy
  $('moveModal').classList.add('open');
  $('moveDate').focus();
}
function moveSession() {
  const s = db.sessions.find(x => x.id === moveId), to = $('moveDate').value;
  if (!s) { closeModal(); toast('Ese entrenamiento ya no existe'); return; } // lo borraste desde otro dispositivo
  if (!/^\d{4}-\d{2}-\d{2}$/.test(to)) { toast('Elegí una fecha'); return; }
  const copy = moveMode === 'copy';
  if (to === s.date) { if (copy) toast('Elegí un día distinto al original'); else closeModal(); return; }
  // Nunca pisamos otro entrenamiento: que decida la persona cuál se queda
  if (db.sessions.some(x => x.day === s.day && x.date === to)) { toast(`Ya hay un entrenamiento de ${dayName(s.day)} ese día`); return; }
  const drafts = readDrafts(), from = s.date;
  if (drafts[draftId(s.day, to)]) { toast('Tenés datos sin guardar en ese día. Guardalos o descartalos primero'); return; }
  if (copy) {
    // structuredClone hace una copia de verdad: si después cambiás un peso en el
    // día nuevo, el original no se entera
    db.sessions.push({ id: `${s.day}_${to}`, day: s.day, date: to, entries: structuredClone(s.entries) });
    save(); closeModal(); toast(`Copiado al ${fmtShort(parseD(to))}. Ajustá lo que haya cambiado`);
    // Abrimos el día nuevo para que lo puedas retocar
    const target = `#/dia/${s.day}/${to}`;
    if (location.hash !== target) location.hash = target;
    else { buildDraft(s.day, to); rerender(); }
    return;
  }
  // Si lo estabas corrigiendo sin guardar, ese borrador viaja con él
  const mine = drafts[draftId(s.day, from)];
  if (mine) { delete drafts[draftId(s.day, from)]; writeDrafts({ ...drafts, [draftId(s.day, to)]: mine }); }

  // El id incluye la fecha: en la nube se crea el casillero nuevo y se borra el viejo
  // en un solo envío, así nunca queda duplicado ni perdido a mitad de camino
  db.sessions = db.sessions.map(x => x === s ? { ...s, id: `${s.day}_${to}`, date: to } : x);
  save(); closeModal(); toast(`Movido al ${fmtShort(parseD(to))}`);

  const wasOpen = current.view === 'day' && draft.day === s.day && draft.date === from;
  const target = current.view === 'cal' ? `#/calendario/${to}` : wasOpen ? `#/dia/${s.day}/${to}` : location.hash;
  if (wasOpen) draft.dirty = false; // ya viajó: que no se copie de nuevo en la fecha vieja
  if (target !== location.hash) { location.hash = target; return; }
  // Seguís en la misma pantalla: actualizamos el "última vez", salvo que estés escribiendo
  if (current.view === 'day' && !draft.dirty) buildDraft(draft.day, draft.date);
  rerender(false);
}

function deleteSession(id) {
  const s = db.sessions.find(x => x.id === id);
  if (!confirm(`¿Borrar la sesión del ${fmtLong(s.date)}? No se puede deshacer.`)) return;
  db.sessions = db.sessions.filter(x => x.id !== id); save();
  dropDraft(s.day, s.date);
  if (draft && draft.date === s.date && draft.day === s.day) buildDraft(draft.day, draft.date);
  rerender(false);
}

/* =========================================================
   5b) CALENDARIO + PROGRESO POR EJERCICIO
   El calendario es una grilla de 7 columnas (lun → dom).
   Para que el día 1 caiga en la columna correcta, arrancamos
   desde el LUNES de la semana del día 1 (aunque sea del mes anterior).
   ========================================================= */
let calOffset = 0;   // 0 = mes actual, -1 = mes anterior...
let progEx = null;   // id del ejercicio elegido en "Progreso"

function renderCalendar(selDate) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
  const month = first.getMonth();
  const start = weekStart(first);
  const t = today();

  let cells = '';
  for (let i = 0; i < 42; i++) { // 6 semanas x 7 días cubre cualquier mes
    const d = addDays(start, i); const iso = fmtISO(d);
    if (i >= 35 && d.getMonth() !== month) break; // si la 6ª semana sobra, no la dibujamos
    const ss = db.sessions.filter(s => s.date === iso);
    cells += `<a href="#/calendario/${iso}" class="cal-day ${d.getMonth() !== month ? 'out' : ''} ${iso === t ? 'today' : ''} ${iso === selDate ? 'sel' : ''} ${ss.length ? 'has' : ''}">
      <span>${d.getDate()}</span>
      ${ss.map(s => `<i class="dot">${esc(dayName(s.day))}</i>`).join('')}
    </a>`;
  }
  const title = first.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

  return `
  <div class="day-hero">
    <div><div class="eyebrow">Tu historial completo</div><h1>Calendario</h1></div>
  </div>

  <div class="cal-layout">
    <div class="glass cal">
      <div class="cal-head">
        <button class="icon-btn" data-click='["month",-1]' aria-label="Mes anterior">‹</button>
        <b style="text-transform:capitalize">${title}</b>
        <button class="icon-btn" data-click='["month",1]' aria-label="Mes siguiente">›</button>
      </div>
      <div class="cal-grid">
        ${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(n => `<span class="cal-wd">${n}</span>`).join('')}
        ${cells}
      </div>
    </div>
    <div class="glass cal-detail">${renderDayDetail(selDate)}</div>
  </div>

  <section>${renderProgress()}</section>`;
}

// Panel derecho: qué hiciste el día elegido, ejercicio por ejercicio
function renderDayDetail(date) {
  if (!date) return `<div class="empty">Tocá un día del calendario para ver qué levantaste.</div>`;
  const ss = db.sessions.filter(s => s.date === date);
  const head = `<h3 class="det-title">${fmtLong(date)}</h3>`;
  if (!ss.length) return head + `<div class="empty">Ese día no entrenaste.</div>`;
  return head + ss.map(s => `
    <div class="det-session">
      <div class="det-top"><span class="chip">${esc(dayName(s.day))}</span>
        <div class="det-acts"><button class="btn btn-ghost btn-sm" data-click='["openMove","${esc(s.id)}","copy"]'>Copiar</button>
        <button class="btn btn-ghost btn-sm" data-click='["openMove","${esc(s.id)}","move"]'>Mover</button>
        <a class="btn btn-ghost btn-sm" href="#/dia/${s.day}/${s.date}">Editar</a></div></div>
      ${s.entries.filter(e => e.sets.length).map(e => `
        <div class="det-ex">
          <b>${esc(exName(e))}</b>
          <small>${setsText(e)}</small>
        </div>`).join('')}
    </div>`).join('');
}

// Tabla de progreso: una fila por sesión en la que hiciste ese ejercicio
function renderProgress() {
  // Juntamos todos los ejercicios que aparecen en tus sesiones (sin repetir)
  const all = new Map();
  db.sessions.forEach(s => s.entries.forEach(e => { if (e.sets.length) all.set(e.exId, exName(e)); }));
  const head = `<div class="sec-head"><div><h2>Progreso por ejercicio</h2>
    <p>Cuánto levantaste (o cuánto tiempo hiciste) cada semana y cuánto subiste o bajaste.</p></div>`;
  if (!all.size) return head + `</div><div class="glass empty">Cuando guardes entrenamientos, acá vas a ver tu evolución.</div>`;
  if (!all.has(progEx)) progEx = all.keys().next().value;

  let rows = db.sessions
    .filter(s => s.entries.some(e => e.exId === progEx && e.sets.length))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(s => {
      const e = s.entries.find(e => e.exId === progEx);
      return { date: s.date, best: bestOf(e), e };
    });

  // Minutos y kilos no se pueden comparar: mostramos solo las del tipo más reciente
  const time = isTime(rows.at(-1).e);
  rows = rows.filter(r => isTime(r.e) === time);
  const show = n => time ? fmtMins(n) : `${fmtN(n)} kg`;

  // Calculamos la diferencia contra la sesión ANTERIOR (por eso recorremos en orden de fecha)
  const body = rows.map((r, i) => {
    const diff = i ? r.best - rows[i - 1].best : null;
    const badge = diff === null ? '<span class="delta">—</span>'
      : diff > 0 ? `<span class="delta up">▲ +${show(diff)}</span>`
      : diff < 0 ? `<span class="delta down">▼ −${show(-diff)}</span>`
      : '<span class="delta">= igual</span>';
    return `<tr>
      <td>Semana del ${fmtShort(weekStart(parseD(r.date)))}</td>
      <td><a href="#/calendario/${r.date}">${fmtShort(parseD(r.date))}</a></td>
      <td>${setsText(r.e)}</td>
      <td><b>${show(r.best)}</b></td><td>${badge}</td></tr>`;
  }).reverse().join(''); // lo más reciente arriba

  const firstB = rows[0].best, lastB = rows.at(-1).best;
  return head + `
    <select class="select" data-change='["pickProgress"]' aria-label="Elegir ejercicio">
      ${[...all].map(([id, n]) => `<option value="${id}" ${id === progEx ? 'selected' : ''}>${esc(n)}</option>`).join('')}
    </select></div>
    <div class="glass week-table">
      <div class="prog-sum">De <b>${show(firstB)}</b> a <b>${show(lastB)}</b> en ${rows.length} ${rows.length === 1 ? 'sesión' : 'sesiones'}
        ${lastB - firstB > 0 ? `<span class="delta up">▲ +${show(lastB - firstB)} en total</span>` : ''}</div>
      <table><thead><tr><th>Semana</th><th>Fecha</th><th>Detalle</th><th>${time ? 'Tiempo' : 'Máx. total'}</th><th>vs. anterior</th></tr></thead>
      <tbody>${body}</tbody></table>
    </div>`;
}

/* ---------- Modal: agregar o editar ejercicio ----------
   modalId = null → ejercicio nuevo; si no, el id del que estás editando */
let modalId = null, modalEquip = 'maquina', modalMode = 'total', modalTrack = 'tiempo';
const $ = id => document.getElementById(id);
function openModal(i) {
  const e = draft.entries[i];
  modalId = e?.exId ?? null;
  modalEquip = e?.equip ?? 'maquina';
  modalMode = e?.mode ?? 'total';
  modalTrack = e && e.equip === 'cardio' ? e.track : 'tiempo';
  $('exName').value = e?.name ?? '';
  $('modalTitle').textContent = e ? 'Editar ejercicio' : 'Nuevo ejercicio';
  $('saveEx').textContent = e ? 'Guardar cambios' : 'Agregar a la rutina';
  $('editNote').hidden = !e;
  paintModal();
  $('modal').classList.add('open');
  $('modal').querySelector('.modal-box').scrollTop = 0;
  $('exName').focus();
}
function closeModal() { document.querySelectorAll('.modal').forEach(m => m.classList.remove('open')); }
function paintModal() {
  $('equipGrid').innerHTML = Object.entries(EQUIP).map(([k, v]) =>
    `<button type="button" class="equip ${k === modalEquip ? 'on' : ''}" aria-pressed="${k === modalEquip}" data-click='["pickEquip","${k}"]'>${v.svg()}${v.label}</button>`).join('');
  const cardio = modalEquip === 'cardio';
  $('trackRow').hidden = !cardio;
  $('modeRow').hidden = cardio && modalTrack === 'tiempo';
  document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === modalMode));
  document.querySelectorAll('#trackSeg button').forEach(b => b.classList.toggle('on', b.dataset.track === modalTrack));
}
$('modeSeg').addEventListener('click', e => { if (e.target.dataset.mode) { modalMode = e.target.dataset.mode; paintModal(); } });
$('trackSeg').addEventListener('click', e => { if (e.target.dataset.track) { modalTrack = e.target.dataset.track; paintModal(); } });
$('cancelEx').onclick = closeModal;
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('saveEx').onclick = () => {
  const name = $('exName').value.trim();
  if (!name) { toast('Poné un nombre al ejercicio'); return; }
  const data = { name, equip: modalEquip, mode: modalMode };
  if (modalEquip === 'cardio') data.track = modalTrack;
  const track = trackOf(data);
  if (modalId) {
    // Editar: el id NO cambia, por eso el historial sigue unido al ejercicio
    const noBar = BAR_EQUIP.includes(modalEquip) ? {} : { bar: '' };
    const r = db.routines[draft.day].find(x => x.id === modalId);
    const e = draft.entries.find(x => x.exId === modalId);
    if (r) Object.assign(r, data, noBar);
    if (e) { changeTrack(e, track); Object.assign(e, data, noBar, { track }); draft.dirty = true; }
  } else {
    const n = { ...ex(name, modalEquip, modalMode), ...data };
    db.routines[draft.day].push(n);
    draft.entries.push({ exId: n.id, ...data, track, bar: '', sets: [blankSet(track)] });
  }
  save(); closeModal(); rerender(false); toast(modalId ? 'Cambios guardados' : `"${name}" agregado`);
};

/* ---------- Editor de rutinas ----------
   Trabajamos sobre una COPIA (daysDraft): si tocás Cancelar, no cambió nada. */
const MAX_DAYS = 12;   // visibles
const MAX_TOTAL = 40;  // contando las quitadas
let daysDraft = [], coverFor = null; // coverFor = id de la rutina a la que le elegís portada

function openDays() {
  daysDraft = structuredClone(db.days);
  coverFor = null;
  paintDays();
  $('daysModal').classList.add('open');
  $('daysModal').querySelector('.modal-box').scrollTop = 0;
}
function paintDays() {
  const on = daysDraft.filter(d => !d.off), off = daysDraft.filter(d => d.off);
  const covers = d => `<div class="cover-grid" role="group" aria-label="Elegir portada">
    ${Object.entries(EQUIP).map(([k, v]) => `<button type="button" class="equip ${k === coverOf(d) ? 'on' : ''}" aria-pressed="${k === coverOf(d)}" data-click='["setCover","${d.id}","${k}"]'>${v.svg()}${v.label}</button>`).join('')}</div>`;
  $('daysList').innerHTML = on.map((d, i) => `<div class="day-row">
      <button type="button" class="day-cover" data-click='["pickCover","${d.id}"]' aria-expanded="${coverFor === d.id}" aria-label="Cambiar portada de ${esc(d.name)}" title="Cambiar portada">${EQUIP[coverOf(d)].svg()}</button>
      <input type="text" id="day-${d.id}" value="${esc(d.name)}" maxlength="24" autocomplete="off" placeholder="Ej: Empuje" aria-label="Nombre de la rutina ${i + 1}" data-input='["typeDay","${d.id}"]'>
      <div class="day-acts">
        <button type="button" class="icon-btn" data-click='["moveDay","${d.id}",-1]' ${i === 0 ? 'disabled' : ''} aria-label="Subir">↑</button>
        <button type="button" class="icon-btn" data-click='["moveDay","${d.id}",1]' ${i === on.length - 1 ? 'disabled' : ''} aria-label="Bajar">↓</button>
        <button type="button" class="icon-btn danger" data-click='["hideDay","${d.id}"]' aria-label="Quitar rutina">×</button>
      </div>
      ${coverFor === d.id ? covers(d) : ''}
    </div>`).join('');
  $('daysOff').innerHTML = off.length ? `<label>Quitadas (conservan ejercicios e historial)</label>
    <div class="off-list">${off.map(d => `<button type="button" class="btn btn-ghost btn-sm" data-click='["showDay","${d.id}"]'>↺ ${esc(d.name)}</button>`).join('')}</div>` : '';
}
const dayDraft = id => daysDraft.find(d => d.id === id);
const roomForDay = () => daysDraft.filter(d => !d.off).length < MAX_DAYS || (toast(`Podés tener hasta ${MAX_DAYS} rutinas`), false);

function addDay() {
  if (!roomForDay()) return;
  if (daysDraft.length >= MAX_TOTAL) { toast('Llegaste al límite: recuperá una quitada y cambiale el nombre'); return; }
  const id = 'r' + uid();
  daysDraft.push({ id, name: '' });
  coverFor = null;
  paintDays();
  $('day-' + id).focus();
}
function hideDay(id) {
  if (daysDraft.filter(d => !d.off).length === 1) { toast('Tiene que quedar al menos una rutina'); return; }
  // Si la acabás de crear y no se guardó, desaparece. Si ya existía, queda oculta.
  if (db.days.some(d => d.id === id)) dayDraft(id).off = true;
  else daysDraft = daysDraft.filter(d => d.id !== id);
  paintDays();
}
function showDay(id) {
  if (!roomForDay()) return;
  const d = dayDraft(id);
  delete d.off;
  daysDraft = [...daysDraft.filter(x => x !== d), d]; // vuelve al final de la lista
  paintDays();
}
function moveDay(id, dir) {
  const on = daysDraft.filter(d => !d.off), i = on.findIndex(d => d.id === id), j = i + dir;
  if (j < 0 || j >= on.length) return;
  [on[i], on[j]] = [on[j], on[i]];
  daysDraft = [...on, ...daysDraft.filter(d => d.off)];
  paintDays();
}
function saveDays() {
  daysDraft.forEach(d => { d.name = d.name.trim(); });
  const empty = daysDraft.find(d => !d.name && !d.off);
  if (empty) { toast('Ponele un nombre a cada rutina'); $('day-' + empty.id).focus(); return; }
  db.days = daysDraft.map(d => okDay({ ...d, name: d.name || dayName(d.id) }));
  // Una rutina nueva arranca sin ejercicios: los cargás entrando en ella
  db.days.forEach(d => { db.routines[d.id] ??= []; });
  save(); closeModal(); rerender(false); toast('Rutinas guardadas');
}

/* =========================================================
   6) RUTEO SIMPLE CON EL HASH DE LA URL
   #/                  → inicio
   #/dia/pecho         → pecho, fecha de hoy
   #/dia/pecho/2026-11-20 → pecho de ese día
   Así cada sección tiene su propio "link" y el botón Atrás funciona.
   ========================================================= */
function route() {
  const [, page, day, date] = location.hash.split('/');
  if (page === 'dia' && db.days.some(d => d.id === day)) {
    const dt = /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : today();
    buildDraft(day, dt);
    return { view: 'day', day };
  }
  if (page === 'calendario') {
    const sel = /^\d{4}-\d{2}-\d{2}$/.test(day || '') ? day : null;
    // Si elegiste un día de otro mes (ej: desde la tabla de progreso), movemos el calendario a ese mes
    if (sel) { const d = parseD(sel), n = new Date(); calOffset = (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth(); }
    return { view: 'cal', sel };
  }
  return { view: 'home' };
}
let current = route();
/* ---------- Pantalla de inicio de sesión ---------- */
function renderLogin() {
  return `<div class="login">
    <div class="eyebrow">Tu registro de pesos</div>
    <h1>Tu progreso,<br>en todos lados</h1>
    <p>Iniciá sesión para guardar tus rutinas y pesos en tu cuenta. Los vas a ver desde el celu y desde la compu.</p>
    <button class="btn-google" data-click='["login"]'>
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      Continuar con Google
    </button>
    <button class="link-btn" data-click='["useGuest"]'>Usar sin cuenta (solo en este navegador)</button>
  </div>`;
}

// Zona de la derecha del menú: botón de login o el usuario conectado
function paintAuth() {
  const box = document.getElementById('authBox');
  const syncTxt = { ok: '✓ En la nube', saving: navigator.onLine ? 'Guardando…' : 'Sin señal: se sube después', error: '⚠ Sin sincronizar' }[auth.sync] || '';
  if (auth.status === 'in') {
    const u = auth.user;
    box.innerHTML = `<span class="sync ${auth.sync}">${syncTxt}</span>
      ${u.photo ? `<img class="avatar" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : ''}
      <span class="uname">${esc(String(u.name).split(' ')[0])}</span>
      <button class="btn btn-ghost btn-sm" data-click='["logout"]'>Salir</button>`;
  } else if (auth.status === 'out') {
    box.innerHTML = `<button class="btn btn-ghost btn-sm" data-click='["login"]'>Iniciar sesión</button>`;
  } else if (auth.status === 'off') {
    box.innerHTML = `<span class="sync" title="${esc(auth.error || 'Firebase no configurado')}">Modo local</span>`;
  } else box.innerHTML = '';
  document.getElementById('footer').textContent = auth.status === 'in'
    ? 'Tus datos se guardan en tu cuenta (y una copia en este navegador). · IRONLOG v' + VERSION
    : 'Tus datos se guardan solo en este navegador. · IRONLOG v' + VERSION;
}

function rerender(scrollTop = true) {
  const y = window.scrollY;
  const app = document.getElementById('app');
  paintAuth();
  // ¿Mostramos la pantalla de login en vez de la app?
  const needLogin = !isGuest() && (auth.status === 'out' || auth.status === 'loading');
  if (needLogin) {
    app.innerHTML = auth.status === 'loading' ? `<div class="login"><p>${esc(auth.error || 'Cargando…')}</p></div>` : renderLogin();
    document.getElementById('navLinks').innerHTML = '';
    return;
  }
  if (auth.error && auth.status === 'off' && !rerender.warned) { rerender.warned = true; toast(auth.error); }
  app.innerHTML = current.view === 'day' ? renderDay(current.day)
                : current.view === 'cal' ? renderCalendar(current.sel)
                : renderHome();
  document.getElementById('navLinks').innerHTML = activeDays().map(d =>
    `<a href="#/dia/${d.id}" class="${current.day === d.id ? 'on' : ''}">${esc(d.name)}</a>`).join('')
    + `<a href="#/calendario" class="${current.view === 'cal' ? 'on' : ''}">📅 Calendario</a>`;
  window.scrollTo(0, scrollTop ? 0 : y);
}
window.addEventListener('hashchange', () => {
  const wasCal = current.view === 'cal';
  current = route();
  // Dentro del calendario no saltamos arriba al tocar un día (sería molesto)
  rerender(!(wasCal && current.view === 'cal'));
});
/* =========================================================
   7) ACCIONES
   Los botones no llevan código adentro (onclick="..."), solo el nombre de una
   acción: data-click='["moveEx",0,-1]'. Acá buscamos ese nombre en una lista
   cerrada y la ejecutamos. Así la CSP puede prohibir TODO el código escrito
   en el HTML, que es por donde entran los ataques de inyección (XSS).
   ========================================================= */
const ACTIONS = {
  week: n => { weekOffset += n; rerender(); },
  month: n => { calOffset += n; rerender(false); },
  pickProgress: el => { progEx = el.value; rerender(false); },
  pickEquip: k => { modalEquip = k; paintModal(); },
  typeBar: (i, el) => setBar(i, el.value),
  setUnit: (i, j, el) => setUnit(i, j, el.value),
  save: () => save(),
  copyAll: () => copyWeights(),
  login: () => window.cloud?.login(),
  typeDay: (id, el) => { dayDraft(id).name = el.value; },
  pickCover: id => { coverFor = coverFor === id ? null : id; paintDays(); },
  setCover: (id, k) => { dayDraft(id).cover = k; coverFor = null; paintDays(); },
  openDays, addDay, hideDay, showDay, moveDay, saveDays, closeModal,
  useStart, openMove, moveSession, goDate, discardDraft, logout, useGuest, openModal, saveSession, deleteSession, copyWeights, setVal, setBar,
  setMode, setTrack, addSet, removeSet, moveEx, removeEx,
};
['click', 'input', 'change'].forEach(type => document.addEventListener(type, ev => {
  const el = ev.target.closest?.(`[data-${type}]`);
  if (!el) return;
  const [name, ...args] = JSON.parse(el.dataset[type]);
  if (Object.hasOwn(ACTIONS, name)) ACTIONS[name](...args, el);
  stashDraft(); // copia de seguridad de lo que vas cargando
}));

// En el celular, cambiar de app puede cerrar la página sin avisar
document.addEventListener('visibilitychange', stashDraft);
window.addEventListener('online', paintAuth);
window.addEventListener('offline', paintAuth);
rerender();
