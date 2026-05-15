/* global React, ReactDOM, Icon, SEED_PATIENTS, fmtEye, shortGrad, AddPatientModal, PdfPreviewModal, TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakToggle, TweakColor, TweakButton */
const { useState, useEffect, useMemo, useRef } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "density": "comfortable",
  "theme": "light",
  "accentH": 200,
  "activeOptica": "OPTICBANDA",
  "showObservations": true,
  "demoMode": false
}/*EDITMODE-END*/;

const TIPO_CLASS = {
  "Lejos y Cerca": "tipo-lyc",
  "Bifocal": "tipo-bif",
  "Solo Cerca": "tipo-ce",
  "Solo Lejos": "tipo-le",
};

function classNames(...xs) { return xs.filter(Boolean).join(" "); }

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [patients, setPatients] = useState([]);
  const [fechaEntrega, setFechaEntrega] = useState("");
  const [search, setSearch] = useState("");
  const [filterOptic, setFilterOptic] = useState("all"); // all | OPTICBANDA | OPTICA DE LA ROSA
  const [expanded, setExpanded] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showPdf, setShowPdf] = useState(false);
  const [flashId, setFlashId] = useState(null);
  const [toasts, setToasts] = useState([]);
  // connection: "live" (Firestore conectado) | "demo" (sin DB) | "error"
  const [connection, setConnection] = useState("loading");

  const isOpticBanda = tweaks.activeOptica === "OPTICBANDA";

  // Apply theme + density + accent at root level so CSS picks it up
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme   = tweaks.theme;
    root.dataset.density = tweaks.density;
    root.style.setProperty("--accent-h", String(tweaks.accentH));
  }, [tweaks.theme, tweaks.density, tweaks.accentH]);

  function pushToast(text, kind = "ok") {
    const id = Math.random().toString(36).slice(2, 8);
    setToasts(t => [...t, { id, text, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800);
  }

  // ── Firestore wiring ──────────────────────────────────────
  // Demo mode: muestra datos de ejemplo locales sin tocar Firebase.
  // Modo en vivo: ambas ópticas leen/escriben en la misma colección.
  useEffect(() => {
    if (tweaks.demoMode) {
      setPatients([...window.SEED_PATIENTS]);
      setFechaEntrega("2026-04-13");
      setConnection("demo");
      return;
    }
    if (!window.PAMI || !window.PAMI.available()) {
      setConnection("error");
      setPatients([]);
      return;
    }
    setConnection("live");
    const u1 = window.PAMI.subscribePatients(setPatients, (err) => {
      console.error(err); setConnection("error");
      pushToast("Error de conexión con Firestore", "danger");
    });
    const u2 = window.PAMI.subscribeBatch((d) => setFechaEntrega(d || "2026-04-13"));
    return () => { u1 && u1(); u2 && u2(); };
  }, [tweaks.demoMode]);

  const nextOrden = useMemo(() => {
    const nums = patients.map(p => parseInt(p.orden, 10)).filter(n => !isNaN(n) && n < 1500);
    return String((nums.length ? Math.max(...nums) : 970) + 1);
  }, [patients]);

  const filtered = useMemo(() => {
    let xs = patients;
    if (filterOptic !== "all") xs = xs.filter(p => p.optica === filterOptic);
    const q = search.trim().toLowerCase();
    if (q) {
      xs = xs.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        p.dni.toLowerCase().includes(q) ||
        p.orden.toLowerCase().includes(q)
      );
    }
    return xs;
  }, [patients, filterOptic, search]);

  const counts = useMemo(() => {
    const banda = patients.filter(p => p.optica === "OPTICBANDA").length;
    const rosa  = patients.filter(p => p.optica === "OPTICA DE LA ROSA").length;
    return { total: patients.length, banda, rosa };
  }, [patients]);

  async function savePatient(p) {
    const isEditing = !!editing;
    if (connection === "live") {
      try {
        await window.PAMI.savePatient(p);
      } catch (e) {
        pushToast("No se pudo guardar: " + e.message, "danger");
        return;
      }
    } else {
      // Demo / sin conexión: actualiza localmente
      setPatients(prev => {
        const idx = prev.findIndex(x => x.id === p.id);
        if (idx >= 0) { const next = [...prev]; next[idx] = p; return next; }
        return [...prev, p];
      });
    }
    setAdding(false); setEditing(null);
    setFlashId(p.id);
    setTimeout(() => setFlashId(null), 1700);
    pushToast(isEditing ? "Paciente actualizado" : `Paciente ${p.orden} agregado · ${p.nombre.split(" ").slice(0, 2).join(" ")}`, "ok");
  }

  async function deletePatient(id) {
    if (connection === "live") {
      try { await window.PAMI.deletePatient(id); }
      catch (e) { pushToast("No se pudo eliminar: " + e.message, "danger"); return; }
    } else {
      setPatients(prev => prev.filter(p => p.id !== id));
    }
    pushToast("Paciente eliminado", "danger");
  }

  async function changeFecha(fecha) {
    if (connection === "live") {
      try { await window.PAMI.setFecha(fecha); }
      catch (e) { pushToast("No se pudo cambiar la fecha: " + e.message, "danger"); return; }
    } else {
      setFechaEntrega(fecha);
    }
  }

  async function clearBatch() {
    if (connection === "live") {
      try { await window.PAMI.clearBatch(); }
      catch (e) { pushToast("No se pudo vaciar el lote: " + e.message, "danger"); return; }
    } else {
      setPatients([]);
    }
    setExpanded(null);
  }

  function generatePdfs() {
    if (!isOpticBanda) {
      pushToast("Solo OPTICBANDA puede generar los PDFs", "danger");
      return;
    }
    if (patients.length === 0) {
      pushToast("No hay pacientes en el lote", "danger");
      return;
    }
    setShowPdf(true);
  }

  return (
    <div className="app">
      {/* TOP BAR */}
      <div className="topbar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <div className="brand-name">Sistema PAMI</div>
            <div className="brand-sub">Carga de pedidos</div>
          </div>
        </div>

        <div className="topbar-divider" />

        <div className="batch-pill">
          <Icon.Calendar style={{ color: "var(--text-subtle)" }} />
          <span>Lote · Entrega <b className="mono">{fechaEntrega.split("-").reverse().join("-")}</b></span>
          <span className="count"><Icon.Users style={{ width: 11, height: 11 }} /> {counts.total}</span>
        </div>

        {isOpticBanda && (
          <input
            type="date"
            value={fechaEntrega}
            onChange={e => changeFecha(e.target.value)}
            style={{
              border: "1px solid var(--border)",
              background: "var(--surface-2)",
              borderRadius: 7,
              padding: "5px 8px",
              color: "var(--text-muted)",
              fontSize: 12,
              outline: "none",
            }}
            title="Cambiar fecha de entrega"
          />
        )}

        <div className="spacer" />

        <div
          className="presence"
          title={
            connection === "live"  ? "Conectado en vivo a Firestore — cambios sincronizados" :
            connection === "demo"  ? "Modo demo — datos solo en esta PC" :
            connection === "error" ? "Sin conexión a Firestore" : "Conectando…"
          }
          style={{
            background: connection === "live" ? "color-mix(in oklch, var(--accent) 12%, transparent)"
                      : connection === "demo" ? "color-mix(in oklch, var(--warning) 16%, transparent)"
                      : connection === "error" ? "color-mix(in oklch, var(--danger) 16%, transparent)"
                      : undefined,
          }}
        >
          <span className="presence-dot" style={{
            background: connection === "live"  ? "var(--accent)"
                     : connection === "demo"  ? "var(--warning)"
                     : connection === "error" ? "var(--danger)" : "var(--text-subtle)",
            boxShadow: "none",
          }} />
          <span className="mono">
            {connection === "live"  ? "En vivo · 2 ópticas" :
             connection === "demo"  ? "Modo demo" :
             connection === "error" ? "Sin conexión" : "Conectando…"}
          </span>
        </div>

        <div className="optic-switcher" role="tablist" aria-label="Óptica activa">
          <button className={isOpticBanda ? "active" : ""} onClick={() => setTweak("activeOptica", "OPTICBANDA")}>
            <span className="dot" /> OPTICBANDA
          </button>
          <button className={!isOpticBanda ? "active" : ""} onClick={() => setTweak("activeOptica", "OPTICA DE LA ROSA")}>
            <span className="dot" /> Óptica de la Rosa
          </button>
        </div>

        <button
          className="btn btn-primary"
          onClick={generatePdfs}
          title={isOpticBanda ? "Generar los 2 PDFs" : "Solo OPTICBANDA puede generar"}
          disabled={!isOpticBanda}
        >
          <Icon.FileText /> Generar PDFs
        </button>
      </div>

      {/* SUBBAR */}
      <div className="main">
        <div>
          <div className="subbar">
            <div className="search">
              <Icon.Search />
              <input placeholder="Buscar por nombre, DNI o N° de orden…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <button className={classNames("filter-chip", filterOptic === "all" && "active")} onClick={() => setFilterOptic("all")}>
              Todas <span className="mono">({counts.total})</span>
            </button>
            <button className={classNames("filter-chip", filterOptic === "OPTICBANDA" && "active")} onClick={() => setFilterOptic("OPTICBANDA")}>
              <span className="optic-tag banda" style={{ display: "inline-flex" }}><span className="swatch" style={{ marginRight: 4 }} /></span>
              OPTICBANDA <span className="mono">({counts.banda})</span>
            </button>
            <button className={classNames("filter-chip", filterOptic === "OPTICA DE LA ROSA" && "active")} onClick={() => setFilterOptic("OPTICA DE LA ROSA")}>
              <span className="optic-tag rosa" style={{ display: "inline-flex" }}><span className="swatch" style={{ marginRight: 4 }} /></span>
              De la Rosa <span className="mono">({counts.rosa})</span>
            </button>

            <div className="spacer" />

            <button className="btn btn-accent" onClick={() => setAdding(true)}>
              <Icon.Plus /> Nuevo paciente
              <span className="kbd" style={{ marginLeft: 6, color: "oklch(0.95 0 0)", borderColor: "oklch(1 0 0 / .25)", background: "oklch(1 0 0 / .12)" }}>N</span>
            </button>
          </div>

          {/* TABLE */}
          <div className="table-wrap" style={{ maxHeight: "calc(100vh - 145px)" }}>
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="icon"><Icon.Users /></div>
                <h3>{patients.length === 0 ? "Lote vacío" : "Sin resultados"}</h3>
                <p>{patients.length === 0 ? "Cargá el primer paciente para abrir el lote del mes." : "Probá otro nombre, DNI o filtro."}</p>
                {patients.length === 0 && (
                  <button className="btn btn-accent" onClick={() => setAdding(true)}>
                    <Icon.Plus /> Agregar paciente
                  </button>
                )}
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th className="col-orden">N°&nbsp;Orden</th>
                    <th className="col-dni">DNI</th>
                    <th className="col-name">Apellido y Nombre</th>
                    <th className="col-tipo">Tipo</th>
                    <th className="col-od">Lejos · OD/OI</th>
                    <th className="col-oi">Cerca · OD/OI</th>
                    <th className="col-optic">Óptica</th>
                    <th className="col-act"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.flatMap((p, idx) => {
                    const isExp = expanded === p.id;
                    const isFlash = flashId === p.id;
                    const opticClass = p.optica === "OPTICBANDA" ? "banda" : "rosa";
                    const opticLabel = p.optica === "OPTICBANDA" ? "OPTICBANDA" : "De la Rosa";
                    const showLejos = p.tipoGrad !== "Solo Cerca";
                    const showCerca = p.tipoGrad !== "Solo Lejos";
                    const out = [];
                    out.push(
                        <tr key={p.id}
                          className={classNames(isExp && "expanded", isFlash && "flash")}
                          onClick={() => setExpanded(isExp ? null : p.id)}
                          style={{ cursor: "pointer" }}
                        >
                          <td className="cell-num">{p.orden}</td>
                          <td className="cell-num">{p.dni}</td>
                          <td className="cell-name">
                            {p.nombre}
                            {p.observaciones && tweaks.showObservations && (
                              <small>· {p.observaciones}</small>
                            )}
                          </td>
                          <td><span className={classNames("tag", TIPO_CLASS[p.tipoGrad])}>{p.tipoGrad}</span></td>
                          <td>
                            {showLejos ? (
                              <div className="grad-summary">
                                <span className="mono">{fmtEye(p.lejos_od)}</span>
                                <span style={{ color: "var(--text-subtle)" }}>·</span>
                                <span className="mono">{fmtEye(p.lejos_oi)}</span>
                              </div>
                            ) : (
                              <span style={{ color: "var(--text-subtle)", fontSize: 12 }}>—</span>
                            )}
                          </td>
                          <td>
                            {showCerca ? (
                              <div className="grad-summary">
                                <span className="mono">{fmtEye(p.cerca_od)}</span>
                                <span style={{ color: "var(--text-subtle)" }}>·</span>
                                <span className="mono">{fmtEye(p.cerca_oi)}</span>
                              </div>
                            ) : (
                              <span style={{ color: "var(--text-subtle)", fontSize: 12 }}>—</span>
                            )}
                          </td>
                          <td>
                            <span className={classNames("optic-tag", opticClass)}>
                              <span className="swatch" /> {opticLabel}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                              <button className="icon-btn" title="Editar" onClick={(e) => { e.stopPropagation(); setEditing(p); }}><Icon.Edit /></button>
                              <button className="icon-btn danger" title="Eliminar" onClick={(e) => { e.stopPropagation(); deletePatient(p.id); }}><Icon.Trash /></button>
                            </div>
                          </td>
                        </tr>
                    );
                    if (isExp) {
                      out.push(
                        <tr key={p.id + "-det"} className="row-detail">
                          <td colSpan={8}>
                            <div className="row-detail-grid">
                              <DetailCard title="Lejos" eye_od={p.lejos_od} eye_oi={p.lejos_oi} disabled={!showLejos} accentH="200" />
                              <DetailCard title="Cerca" eye_od={p.cerca_od} eye_oi={p.cerca_oi} disabled={!showCerca} accentH="155" />
                              <div className="detail-side">
                                <div className="obs">
                                  <h4>Observaciones</h4>
                                  {p.observaciones ? <p>{p.observaciones}</p> : <p className="empty">Sin observaciones</p>}
                                </div>
                                <div className="obs">
                                  <h4>Cargado por</h4>
                                  <p className="mono" style={{ fontSize: 12 }}>{p.optica}</p>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                    return out;
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* STATUS BAR */}
          <div className="statusbar">
            <span>{patients.length} paciente{patients.length === 1 ? "" : "s"} en el lote</span>
            <span className="sep" />
            <span>OPTICBANDA <b style={{ color: "var(--text-muted)" }}>{counts.banda}</b></span>
            <span>·</span>
            <span>De la Rosa <b style={{ color: "var(--text-muted)" }}>{counts.rosa}</b></span>
            <span className="sep" />
            <span>Sincronizado en tiempo real · Firestore</span>
            <div style={{ flex: 1 }} />
            <span style={{ color: "var(--text-subtle)" }}>v0.1 · prototipo</span>
          </div>
        </div>
      </div>

      {/* MODALS */}
      {adding && (
        <AddPatientModal
          nextOrden={nextOrden}
          optica={tweaks.activeOptica}
          onClose={() => setAdding(false)}
          onSave={savePatient}
        />
      )}
      {editing && (
        <AddPatientModal
          initial={editing}
          nextOrden={nextOrden}
          optica={tweaks.activeOptica}
          onClose={() => setEditing(null)}
          onSave={savePatient}
        />
      )}
      {showPdf && (
        <PdfPreviewModal
          patients={patients}
          fechaEntrega={fechaEntrega}
          onClose={() => setShowPdf(false)}
          onToast={pushToast}
          onClearBatch={() => {
            clearBatch();
            pushToast("Lote limpiado · listo para el próximo mes", "accent");
          }}
        />
      )}

      {/* TOASTS */}
      <div className="toast-stack">
        {toasts.map(t => (
          <div key={t.id} className={classNames("toast", t.kind)}>
            <span className="dot" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* TWEAKS */}
      <TweaksPanel title="Tweaks">
        <TweakSection title="Apariencia">
          <TweakRadio label="Tema"     value={tweaks.theme}   onChange={v => setTweak("theme", v)}   options={[{ value: "light", label: "Claro" }, { value: "dark", label: "Oscuro" }]} />
          <TweakRadio label="Densidad" value={tweaks.density} onChange={v => setTweak("density", v)} options={[{ value: "comfortable", label: "Cómoda" }, { value: "compact", label: "Compacta" }]} />
          <TweakColor  label="Acento"  value={tweaks.accentH} onChange={v => setTweak("accentH", v)} options={[200, 155, 25, 285, 250]} />
        </TweakSection>
        <TweakSection title="Datos">
          <TweakToggle label="Modo demo (sin Firestore)" value={tweaks.demoMode}         onChange={v => setTweak("demoMode", v)} />
          <TweakToggle label="Mostrar observaciones"     value={tweaks.showObservations} onChange={v => setTweak("showObservations", v)} />
        </TweakSection>
        <TweakSection title="Acciones">
          <TweakButton label="Agregar paciente"   onClick={() => setAdding(true)} />
          <TweakButton label="Generar PDFs"       onClick={generatePdfs} disabled={!isOpticBanda || patients.length === 0} />
          <TweakButton label="Vaciar lote"        onClick={() => { clearBatch(); pushToast("Lote vaciado", "danger"); }} disabled={patients.length === 0} />
          <TweakButton label="Cargar datos demo en Firestore"
                       onClick={async () => {
                         try { await window.PAMI.seedDemo(); pushToast("Datos demo cargados", "ok"); }
                         catch (e) { pushToast("No se pudo cargar: " + e.message, "danger"); }
                       }}
                       disabled={connection !== "live"} />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

const Fragment = React.Fragment;

// Listen for keyboard shortcut N → new patient
window.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const ev = new CustomEvent("__pami_new_patient");
    window.dispatchEvent(ev);
  }
});

function DetailCard({ title, eye_od, eye_oi, disabled, accentH }) {
  if (disabled) {
    return (
      <div className="detail-card" style={{ opacity: 0.45 }}>
        <h4>{title}</h4>
        <div style={{ fontSize: 12, color: "var(--text-subtle)", padding: "8px 0" }}>No requerido para este tipo de graduación</div>
      </div>
    );
  }
  function row(label, eye) {
    const has = (k) => eye[k] && eye[k].toString().trim() !== "";
    function cell(k, fmt) {
      return has(k)
        ? <div className="val has">{fmt ? fmt(eye[k]) : eye[k]}</div>
        : <div className="val empty">—</div>;
    }
    function fmtSph(v) {
      let n = String(v).trim(); if (!/^[+-]/.test(n)) n = "+" + n; return n;
    }
    return [
      <div key="lab" className="eye-label">{label}</div>,
      React.cloneElement(cell("esf", fmtSph), { key: "esf" }),
      React.cloneElement(cell("cil", fmtSph), { key: "cil" }),
      React.cloneElement(cell("eje"),         { key: "eje" }),
    ];
  }
  return (
    <div className="detail-card" style={{ "--accent-h": accentH }}>
      <h4>{title} <span className="pill">OD · OI</span></h4>
      <div className="eye-grid">
        <div className="col-h first" />
        <div className="col-h">ESF</div>
        <div className="col-h">CIL</div>
        <div className="col-h">EJE</div>
        {row("OD", eye_od)}
        {row("OI", eye_oi)}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
