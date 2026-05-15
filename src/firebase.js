/* Realtime Database wiring for el Sistema PAMI.
   Usa Firebase Realtime Database (no Firestore) — gratis en Spark, sin billing.
   La API pública window.PAMI no cambia, solo cambia la implementación. */
(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyDpDj_dHdnkwc4p4UtnQTZCGV9K1t0bILE",
    authDomain: "pami-670f2.firebaseapp.com",
    // databaseURL se completa al crear el RTDB desde la consola.
    // Formato: https://<project-id>-default-rtdb.firebaseio.com
    // (o https://<project-id>-default-rtdb.<region>.firebasedatabase.app si elegís europe/asia)
    databaseURL: "https://pami-670f2-default-rtdb.firebaseio.com",
    projectId: "pami-670f2",
    storageBucket: "pami-670f2.firebasestorage.app",
    messagingSenderId: "919263854977",
    appId: "1:919263854977:web:9c8ba3283a10ccae686880",
  };

  let db = null;
  let initError = null;
  try {
    if (typeof firebase !== "undefined" && firebase.initializeApp) {
      firebase.initializeApp(firebaseConfig);
      db = firebase.database();
    } else {
      initError = "Firebase SDK no cargó (¿sin internet?)";
    }
  } catch (e) {
    initError = e && e.message ? e.message : String(e);
  }

  function noop() { return () => {}; }

  // RTDB guarda como JSON anidado: /pacientes/{id} → patient
  //                                /config/loteActual → { fechaEntrega }
  window.PAMI = {
    db,
    initError,
    available: () => !!db,

    // Real-time listener for patients. cb receives Array<Patient> ordered by createdAt asc.
    subscribePatients(cb, onError) {
      if (!db) return noop();
      const ref = db.ref("pacientes");
      const handler = (snap) => {
        const val = snap.val() || {};
        const list = Object.entries(val).map(([id, data]) => ({ id, ...data }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        cb(list);
      };
      ref.on("value", handler, (err) => onError && onError(err));
      return () => ref.off("value", handler);
    },

    // Real-time listener for config/loteActual.
    subscribeBatch(cb, onError) {
      if (!db) return noop();
      const ref = db.ref("config/loteActual");
      const handler = (snap) => cb((snap.val() || {}).fechaEntrega || "");
      ref.on("value", handler, (err) => onError && onError(err));
      return () => ref.off("value", handler);
    },

    async savePatient(p) {
      if (!db) throw new Error("Sin conexión");
      const { id, ...rest } = p;
      const ref = db.ref("pacientes/" + id);
      const existing = await ref.once("value");
      if (!existing.exists()) {
        rest.createdAt = rest.createdAt || Date.now();
      } else {
        // preserve createdAt
        rest.createdAt = (existing.val() || {}).createdAt || rest.createdAt || Date.now();
      }
      await ref.set(rest);
    },

    async deletePatient(id) {
      if (!db) throw new Error("Sin conexión");
      await db.ref("pacientes/" + id).remove();
    },

    async clearBatch() {
      if (!db) throw new Error("Sin conexión");
      await db.ref("pacientes").remove();
    },

    async setFecha(fecha) {
      if (!db) throw new Error("Sin conexión");
      await db.ref("config/loteActual").set({ fechaEntrega: fecha });
    },

    async seedDemo() {
      if (!db) throw new Error("Sin conexión");
      const list = window.SEED_PATIENTS || [];
      const updates = {};
      list.forEach((p) => {
        const { id, ...rest } = p;
        if (!rest.createdAt) rest.createdAt = Date.now();
        updates["pacientes/" + id] = rest;
      });
      updates["config/loteActual"] = { fechaEntrega: "2026-04-13" };
      await db.ref().update(updates);
    },
  };
})();
