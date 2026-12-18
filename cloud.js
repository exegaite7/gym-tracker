// =========================================================
// CLOUD.JS — Inicio de sesión con Google + sincronización en vivo
//
// Por qué está en un archivo aparte:
//  - Firebase se carga como "módulo" (import ... from ...).
//  - app.js es un script común.
//  Separarlos evita mezclar los dos estilos. Se comunican así:
//    app.js      → expone window.app   (datos y pantalla)
//    cloud.js    → expone window.cloud (login, logout, guardar)
//
// Cómo se guardan los datos en Firestore:
//    users/<id del usuario> → {
//      days:       [ {id, name, cover, off}, ... ]   ← tus rutinas, en orden
//      routines:   { pecho: [...], espalda: [...], ... },
//      sessionMap: { "pecho_2026-12-18": {...}, "piernas_2026-12-19": {...} }
//    }
//  Cada entrenamiento tiene su propio casillero en sessionMap. Al guardar
//  tocamos SOLO ese casillero, así dos dispositivos no se pisan entre sí.
//  (Límite de Firestore: 1 MB por documento. Alcanza para varios años.)
// =========================================================
import { firebaseConfig } from './firebase-config.js';

const app = window.app;

// Si todavía no pegaste tu configuración, seguimos en modo local.
if (!app) {
  // app.js se detuvo (por ejemplo, porque nos abrieron dentro de otra página)
} else if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'PEGAR_ACA') {
  app.setAuth({ status: 'off' });
} else {
  start().catch(err => {
    // Por ejemplo: sin internet y no se pudo descargar Firebase
    console.error('No se pudo iniciar Firebase', err);
    app.setAuth({ status: 'off', error: 'No se pudo conectar con el servidor de cuentas.' });
  });
}

// Lista de entrenamientos → casilleros. La clave es rutina + fecha: si cargás
// el mismo día desde dos dispositivos, es UN entrenamiento y no dos repetidos.
function toMap(sessions) {
  const map = {};
  (sessions || []).forEach(s => { const id = `${s.day}_${s.date}`; map[id] = { ...s, id }; });
  return map;
}

async function start() {
  // Importamos Firebase desde su CDN (no hace falta instalar nada)
  const CDN = 'https://www.gstatic.com/firebasejs/10.12.2';
  const { initializeApp } = await import(`${CDN}/firebase-app.js`);
  const { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } =
    await import(`${CDN}/firebase-auth.js`);
  const {
    initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
    doc, onSnapshot, setDoc, updateDoc, runTransaction, deleteField, FieldPath, serverTimestamp,
    terminate, clearIndexedDbPersistence,
  } = await import(`${CDN}/firebase-firestore.js`);

  const fb = initializeApp(firebaseConfig);
  const auth = getAuth(fb);
  // Caché persistente: lo que anotás sin señal queda en el dispositivo
  // (aunque cierres la página) y Firebase lo sube cuando vuelve internet.
  const store = initializeFirestore(fb, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    ignoreUndefinedProperties: true,
  });

  let ref = null;        // documento del usuario conectado
  let stop = null;       // función para dejar de escuchar
  let preparing = false; // evita crear o convertir la cuenta dos veces

  function fail(e) {
    console.error(e);
    stop?.(); stop = null;
    app.setAuth({ status: 'off', error: 'Entraste, pero no se pudieron leer tus datos (' + (e.code || e.message) + ').' });
  }

  window.cloud = {
    async login() {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' }); // deja elegir cuenta
      try {
        await signInWithPopup(auth, provider);
      } catch (e) {
        // Algunos celulares bloquean las ventanas emergentes: probamos redirigiendo
        if (e.code === 'auth/popup-blocked') return signInWithRedirect(auth, provider);
        if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
          app.toast('No se pudo iniciar sesión: ' + e.code);
        }
      }
    },

    async logout() {
      stop?.(); stop = null;
      await signOut(auth);
      // Borramos la copia guardada en este navegador (por si es una compu compartida)
      try { await terminate(store); await clearIndexedDbPersistence(store); } catch (e) { console.warn(e); }
      location.reload();
    },

    // Sube solo lo que cambió: { routines: {pecho: [...]}, upsert: [sesiones], remove: [ids] }
    push({ days, routines, upsert, remove }) {
      if (!ref) return;
      const args = [];
      if (days) args.push('days', days);
      // FieldPath apunta a UN casillero: "dentro de sessionMap, el que se llama X"
      Object.entries(routines).forEach(([day, list]) => args.push(new FieldPath('routines', day), list));
      upsert.forEach(s => args.push(new FieldPath('sessionMap', s.id), s));
      remove.forEach(id => args.push(new FieldPath('sessionMap', id), deleteField()));
      if (!args.length) return;
      updateDoc(ref, 'updatedAt', serverTimestamp(), ...args).catch(e => {
        console.error(e);
        app.setAuth({ sync: 'error' });
        app.toast('No se pudo guardar en la nube (' + e.code + ')');
      });
    },
  };

  // Primera vez con cuenta: subimos lo que había anotado sin cuenta en este navegador
  async function createAccount() {
    const g = app.guestData();
    await setDoc(ref, { days: g.days, routines: g.routines, sessionMap: toMap(g.sessions), updatedAt: serverTimestamp() });
    app.toast('¡Cuenta creada! Subimos tus datos de este navegador.');
  }

  // Versión anterior: los entrenamientos eran una sola lista ("sessions").
  // Los pasamos a casilleros. La transacción relee el documento antes de escribir:
  // si otro dispositivo ya lo convirtió, no hace nada.
  function convertOldFormat() {
    return runTransaction(store, async tx => {
      const d = (await tx.get(ref)).data();
      if (!Array.isArray(d.sessions)) return;
      tx.update(ref, { sessionMap: { ...toMap(d.sessions), ...(d.sessionMap || {}) }, sessions: deleteField() });
    });
  }

  function prepare(job) {
    if (preparing) return;
    preparing = true;
    job().catch(fail).finally(() => { preparing = false; });
  }

  // Firebase nos avisa cada vez que alguien entra o sale (también al recargar la página)
  onAuthStateChanged(auth, user => {
    stop?.(); stop = null;
    if (!user) { ref = null; app.signedOut(); return; }

    ref = doc(store, 'users', user.uid);
    const who = { uid: user.uid, name: user.displayName || user.email, photo: user.photoURL };
    app.setAuth({ status: 'loading', error: '' });
    const slow = setTimeout(() => app.setAuth({ status: 'loading', error: 'Sin conexión. Tu registro se va a cargar solo cuando vuelva internet.' }), 8000);

    // onSnapshot = "avisame ahora y cada vez que cambie", venga de donde venga el cambio
    const unsub = onSnapshot(ref, { includeMetadataChanges: true }, snap => {
      const { fromCache, hasPendingWrites } = snap.metadata;
      if (!snap.exists()) {
        // Ojo: "no está en la caché" no significa "no existe". Solo creamos
        // la cuenta si lo confirmó el servidor.
        if (!fromCache) prepare(createAccount);
        return;
      }
      const d = snap.data();
      if (Array.isArray(d.sessions)) { if (!fromCache) prepare(convertOldFormat); return; }
      clearTimeout(slow);
      const sessions = Object.entries(d.sessionMap || {}).map(([id, s]) => ({ ...s, id }));
      app.cloudData(who, { days: d.days, routines: d.routines, sessions }, hasPendingWrites ? 'saving' : 'ok');
    }, e => { clearTimeout(slow); fail(e); });
    stop = () => { clearTimeout(slow); unsub(); };
  });
}
