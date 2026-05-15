/* global React, Icon */
const { useState, useEffect, useRef } = React;

const TIPOS = [
  { id: "Lejos y Cerca", short: "L+C",  desc: "Cerca y Lejos" },
  { id: "Bifocal",       short: "Bif",  desc: "Multifocal" },
  { id: "Solo Cerca",    short: "C",    desc: "Solo cerca" },
  { id: "Solo Lejos",    short: "L",    desc: "Solo lejos" },
];

function emptyEye() { return { esf: "", cil: "", eje: "" }; }
function emptyPatient() {
  return {
    orden: "", dni: "", nombre: "",
    tipoGrad: "Lejos y Cerca",
    lejos_od: emptyEye(), lejos_oi: emptyEye(),
    cerca_od: emptyEye(), cerca_oi: emptyEye(),
    observaciones: "",
  };
}

function GradGrid({ title, accent, prefix, values, set, disabled }) {
  return (
    <div className={"grad-section" + (disabled ? " disabled" : "")}>
      <h3 style={{ "--accent-h": accent }}>{title}</h3>
      <div className="grad-grid">
        <div className="head first" />
        <div className="head">ESF</div>
        <div className="head">CIL</div>
        <div className="head">EJE</div>

        <div className="eye-lab">OD</div>
        <input className="mono" placeholder="—"  value={values[prefix + "_od"].esf} onChange={e => set(prefix + "_od", "esf", e.target.value)} />
        <input className="mono" placeholder="—"  value={values[prefix + "_od"].cil} onChange={e => set(prefix + "_od", "cil", e.target.value)} />
        <input className="mono" placeholder="—"  value={values[prefix + "_od"].eje} onChange={e => set(prefix + "_od", "eje", e.target.value)} />

        <div className="eye-lab">OI</div>
        <input className="mono" placeholder="—"  value={values[prefix + "_oi"].esf} onChange={e => set(prefix + "_oi", "esf", e.target.value)} />
        <input className="mono" placeholder="—"  value={values[prefix + "_oi"].cil} onChange={e => set(prefix + "_oi", "cil", e.target.value)} />
        <input className="mono" placeholder="—"  value={values[prefix + "_oi"].eje} onChange={e => set(prefix + "_oi", "eje", e.target.value)} />
      </div>
      <button type="button" className="copy-btn" onClick={() => {
        set(prefix + "_oi", "esf", values[prefix + "_od"].esf);
        set(prefix + "_oi", "cil", values[prefix + "_od"].cil);
        set(prefix + "_oi", "eje", values[prefix + "_od"].eje);
      }}>
        <Icon.Copy /> Copiar OD → OI
      </button>
    </div>
  );
}

function AddPatientModal({ initial, nextOrden, optica, onClose, onSave }) {
  // Order number starts empty — each óptica handles its own numbering.
  const [p, setP] = useState(initial || { ...emptyPatient(), orden: "" });
  const [touched, setTouched] = useState(false);
  const firstRef = useRef(null);

  useEffect(() => { firstRef.current && firstRef.current.focus(); }, []);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function setField(k, v) { setP(prev => ({ ...prev, [k]: v })); }
  function setEye(eyeKey, sub, v) {
    setP(prev => ({ ...prev, [eyeKey]: { ...prev[eyeKey], [sub]: v } }));
  }

  const showLejos = p.tipoGrad !== "Solo Cerca";
  const showCerca = p.tipoGrad !== "Solo Lejos";

  const errors = {};
  if (!p.orden.trim())  errors.orden = "Requerido";
  if (!p.dni.trim())    errors.dni   = "Requerido";
  if (!p.nombre.trim()) errors.nombre = "Requerido";
  const valid = Object.keys(errors).length === 0;

  function submit() {
    setTouched(true);
    if (!valid) return;
    onSave({
      id: initial?.id || ("p_" + Math.random().toString(36).slice(2, 9)),
      ...p,
      optica: initial?.optica || optica,
      createdAt: initial?.createdAt || Date.now(),
    });
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal wide" role="dialog" aria-modal="true">
        <div className="modal-head">
          <h2>
            {initial ? "Editar paciente" : "Nuevo paciente"}
            <small>Lote 13-04-2026 · cargado por <b>{optica}</b></small>
          </h2>
          <button className="icon-btn" onClick={onClose}><Icon.X /></button>
        </div>

        <div className="modal-body">
          <div className="field-row" style={{ gridTemplateColumns: "100px 140px 1fr", marginBottom: 16 }}>
            <div className="field">
              <label>N° Orden</label>
              <input ref={firstRef} className="mono" value={p.orden} onChange={e => setField("orden", e.target.value)} />
              {touched && errors.orden && <small style={{ color: "var(--danger)", fontSize: 11 }}>{errors.orden}</small>}
            </div>
            <div className="field">
              <label>DNI</label>
              <input className="mono" value={p.dni} onChange={e => setField("dni", e.target.value)} placeholder="00.000.000" />
              {touched && errors.dni && <small style={{ color: "var(--danger)", fontSize: 11 }}>{errors.dni}</small>}
            </div>
            <div className="field">
              <label>Apellido y nombre</label>
              <input value={p.nombre} onChange={e => setField("nombre", e.target.value.toUpperCase())} placeholder="APELLIDO NOMBRE" style={{ textTransform: "uppercase" }} />
              {touched && errors.nombre && <small style={{ color: "var(--danger)", fontSize: 11 }}>{errors.nombre}</small>}
            </div>
          </div>

          <div className="field" style={{ marginBottom: 16 }}>
            <label>Tipo de graduación</label>
            <div className="tipo-seg">
              {TIPOS.map(t => (
                <button key={t.id} type="button" className={p.tipoGrad === t.id ? "active" : ""} onClick={() => setField("tipoGrad", t.id)}>
                  {t.id}
                  <span className="desc">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
            <GradGrid title="Lejos" accent="200" prefix="lejos" values={p} set={setEye} disabled={!showLejos} />
            <GradGrid title="Cerca" accent="155" prefix="cerca" values={p} set={setEye} disabled={!showCerca} />
          </div>

          <div className="field">
            <label>Observaciones <span style={{ fontWeight: 400, textTransform: "none", color: "var(--text-subtle)" }}>(opcional)</span></label>
            <textarea value={p.observaciones} onChange={e => setField("observaciones", e.target.value)} placeholder="Marco, antirreflejo, alto índice, reposición..." />
          </div>
        </div>

        <div className="modal-foot">
          <span className="hint">
            <span className="kbd">Esc</span> cerrar &nbsp; <span className="kbd">⌘ ↵</span> guardar
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={touched && !valid}>
              <Icon.Check /> {initial ? "Guardar cambios" : "Agregar paciente"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.AddPatientModal = AddPatientModal;
