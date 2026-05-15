/* global React, Icon, html2canvas, jspdf */
const { useState, useEffect, useRef } = React;

// ── Format helpers ──────────────────────────────────────────────
function fmtSph(v) {
  if (v === undefined || v === null) return "";
  let n = String(v).trim();
  if (n === "") return "";
  if (!/^[+-]/.test(n)) n = "+" + n;
  return n;
}
function fmtCil(v) {
  if (v === undefined || v === null) return "";
  let n = String(v).trim();
  if (n === "") return "";
  if (!/^[+-]/.test(n)) n = "+" + n;
  return n;
}

function eyeLine(eye) {
  const esf = (eye.esf || "").trim();
  const cil = (eye.cil || "").trim();
  const eje = (eye.eje || "").trim();
  if (!esf && !cil && !eje) return "NEUTRO";
  const parts = [];
  if (esf) parts.push(fmtSph(esf));
  if (cil) parts.push(fmtCil(cil));
  let line = parts.join(" ");
  if (eje) line += (line ? " " : "") + "x " + eje;
  return line || "NEUTRO";
}

function fabSpec(eye) {
  const esf = (eye.esf || "").trim();
  const cil = (eye.cil || "").trim();
  if (!esf && !cil) return "NEUTRO";
  if (esf && !cil) return "ESF " + fmtSph(esf);
  if (!esf && cil) return "CIL " + fmtCil(cil);
  return fmtSph(esf) + " " + fmtCil(cil);
}

function eyesEqualSpec(a, b) {
  return (a.esf||"").trim() === (b.esf||"").trim() && (a.cil||"").trim() === (b.cil||"").trim();
}

function buildFabLines(patients) {
  const lines = [];
  function pushPair(od, oi) {
    if (eyesEqualSpec(od, oi)) {
      lines.push({ par: "1 PAR",  spec: fabSpec(od) });
    } else {
      lines.push({ par: "½ PAR", spec: fabSpec(od) });
      lines.push({ par: "½ PAR", spec: fabSpec(oi) });
    }
  }
  patients.forEach(p => {
    if (p.tipoGrad === "Bifocal") return;
    if (p.tipoGrad === "Lejos y Cerca" || p.tipoGrad === "Solo Lejos") {
      pushPair(p.lejos_od, p.lejos_oi);
    }
    if (p.tipoGrad === "Lejos y Cerca" || p.tipoGrad === "Solo Cerca") {
      pushPair(p.cerca_od, p.cerca_oi);
    }
  });
  return lines;
}

function tipoLabel(t) {
  if (t === "Lejos y Cerca") return "LEJOS Y CERCA";
  if (t === "Bifocal")       return "BIFOCAL";
  if (t === "Solo Cerca")    return "CERCA";
  if (t === "Solo Lejos")    return "LEJOS";
  return (t || "").toUpperCase();
}

// ── PDF 1 — Patient list ────────────────────────────────────────
function PdfPagePatients({ patients, fechaEntrega }) {
  const fechaTxt = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "—";
  return (
    <div className="pdf-page pdf-real">
      <table className="pdf-real-table">
        <thead>
          <tr>
            <th style={{ width: 60 }}>ORDEN</th>
            <th style={{ width: 220 }}>DNI Y NOMBRE</th>
            <th style={{ width: 110 }}>LENTES</th>
            <th>GRADUACION</th>
          </tr>
        </thead>
        <tbody>
          {patients.map(p => {
            const showLejos = p.tipoGrad !== "Solo Cerca";
            const showCerca = p.tipoGrad !== "Solo Lejos";
            return (
              <tr key={p.id}>
                <td className="c">{p.orden}</td>
                <td>
                  <div>{p.dni}</div>
                  <div style={{ fontWeight: 700 }}>{p.nombre}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{tipoLabel(p.tipoGrad)}</div>
                </td>
                <td>
                  {showLejos && (
                    <div>
                      <div style={{ fontWeight: 700 }}>GRADUACION LEJOS</div>
                      <div>OD: {eyeLine(p.lejos_od)}</div>
                      <div>OI: {eyeLine(p.lejos_oi)}</div>
                    </div>
                  )}
                  {showCerca && (
                    <div style={{ marginTop: showLejos ? 6 : 0 }}>
                      <div style={{ fontWeight: 700 }}>GRADUACION CERCA</div>
                      <div>OD: {eyeLine(p.cerca_od)}</div>
                      <div>OI: {eyeLine(p.cerca_oi)}</div>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="pdf-real-foot">
        <span>OPTICBANDA</span>
        <span>FECHA DE ENTREGA {fechaTxt}</span>
      </div>
    </div>
  );
}

// ── PDF 2 — Manufacturing list ─────────────────────────────────
function PdfPageFab({ patients, fechaEntrega }) {
  const fechaTxt = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "—";
  const lines = buildFabLines(patients);
  return (
    <div className="pdf-page pdf-real">
      <h1 className="pdf-real-title">GRADUACIONES PAMI - {fechaTxt}</h1>
      <div className="pdf-fab-real">
        {lines.map((l, i) => (
          <div key={i} className="fab-row">
            <span className="par">{l.par}</span>
            <span className="spec">{l.spec}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PDF generation via jsPDF (nativo, archivos chicos) ─────────
function generatePatientsPdf(patients, fechaEntrega) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const fechaTxt = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "—";
  const pageW = 210, pageH = 297;
  const marginX = 12, marginTop = 14;
  const colX = [marginX, marginX + 18, marginX + 80, marginX + 117]; // ORDEN, DNI+NOMBRE, LENTES, GRADUACION
  const colW = [18, 62, 37, pageW - marginX - (marginX + 117)]; // last col: ~64mm

  doc.setFont("helvetica", "normal");

  function drawHeader(y) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setDrawColor(0);
    doc.setLineWidth(0.2);
    const headers = ["ORDEN", "DNI Y NOMBRE", "LENTES", "GRADUACION"];
    const h = 7;
    for (let i = 0; i < 4; i++) {
      doc.rect(colX[i], y, colW[i], h);
      doc.text(headers[i], colX[i] + 2, y + 5);
    }
    return y + h;
  }

  function patientRowHeight(p) {
    const showLejos = p.tipoGrad !== "Solo Cerca";
    const showCerca = p.tipoGrad !== "Solo Lejos";
    let lines = 0;
    if (showLejos) lines += 3; // header + OD + OI
    if (showCerca) lines += 3;
    const gradH = lines * 4.2 + 2;
    const nameH = 4.2 * 2 + 2; // dni + name
    return Math.max(gradH, nameH, 12);
  }

  function drawRow(p, y) {
    const h = patientRowHeight(p);
    doc.setLineWidth(0.2);
    for (let i = 0; i < 4; i++) doc.rect(colX[i], y, colW[i], h);

    // ORDEN (centered, bold)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(String(p.orden || ""), colX[0] + colW[0] / 2, y + h / 2 + 1.5, { align: "center" });

    // DNI + NAME
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(String(p.dni || ""), colX[1] + 2, y + 5);
    doc.setFont("helvetica", "bold");
    const nameLines = doc.splitTextToSize(String(p.nombre || ""), colW[1] - 4);
    doc.text(nameLines, colX[1] + 2, y + 9);

    // LENTES
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(tipoLabel(p.tipoGrad), colX[2] + 2, y + 5);

    // GRADUACION
    const showLejos = p.tipoGrad !== "Solo Cerca";
    const showCerca = p.tipoGrad !== "Solo Lejos";
    let yy = y + 4.5;
    doc.setFontSize(9);
    if (showLejos) {
      doc.setFont("helvetica", "bold");
      doc.text("GRADUACION LEJOS", colX[3] + 2, yy); yy += 4.2;
      doc.setFont("helvetica", "normal");
      doc.text("OD: " + eyeLine(p.lejos_od), colX[3] + 2, yy); yy += 4.2;
      doc.text("OI: " + eyeLine(p.lejos_oi), colX[3] + 2, yy); yy += 4.2;
    }
    if (showCerca) {
      if (showLejos) yy += 1;
      doc.setFont("helvetica", "bold");
      doc.text("GRADUACION CERCA", colX[3] + 2, yy); yy += 4.2;
      doc.setFont("helvetica", "normal");
      doc.text("OD: " + eyeLine(p.cerca_od), colX[3] + 2, yy); yy += 4.2;
      doc.text("OI: " + eyeLine(p.cerca_oi), colX[3] + 2, yy); yy += 4.2;
    }
    return y + h;
  }

  function drawFooter() {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("OPTICBANDA", marginX, pageH - 10);
    doc.text("FECHA DE ENTREGA " + fechaTxt, pageW - marginX, pageH - 10, { align: "right" });
  }

  let y = marginTop;
  y = drawHeader(y);
  for (const p of patients) {
    const rowH = patientRowHeight(p);
    if (y + rowH > pageH - 18) {
      drawFooter();
      doc.addPage();
      y = marginTop;
      y = drawHeader(y);
    }
    y = drawRow(p, y);
  }
  drawFooter();

  return doc;
}

function generateFabPdf(patients, fechaEntrega) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const fechaTxt = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "—";
  const pageW = 210, pageH = 297;
  const lines = buildFabLines(patients);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("GRADUACIONES PAMI - " + fechaTxt, pageW / 2, 18, { align: "center" });

  doc.setFontSize(11);
  const startY = 30;
  const lineH = 6.5;
  const parX = 20;
  const specX = 50;
  let y = startY;

  for (const l of lines) {
    if (y > pageH - 15) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.text(l.par, parX, y);
    doc.setFont("helvetica", "normal");
    doc.text(l.spec, specX, y);
    y += lineH;
  }

  return doc;
}

function pdfFileName(kind, fechaEntrega) {
  const f = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "lote";
  if (kind === "pacientes") return `PACIENTES_${f}.pdf`;
  return `GRADUACIONES_${f}.pdf`;
}

function PdfPreviewModal({ patients, fechaEntrega, onClose, onToast, onClearBatch }) {
  const [tab, setTab] = useState("pacientes");
  const [generating, setGenerating] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setGenerating(false), 500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const lines = buildFabLines(patients);

  function downloadOne(kind) {
    try {
      const doc = kind === "pacientes"
        ? generatePatientsPdf(patients, fechaEntrega)
        : generateFabPdf(patients, fechaEntrega);
      doc.save(pdfFileName(kind, fechaEntrega));
      onToast("PDF descargado", "ok");
    } catch (e) {
      console.error(e);
      onToast("Error generando PDF: " + e.message, "danger");
    }
  }

  function downloadBoth() {
    try {
      const d1 = generatePatientsPdf(patients, fechaEntrega);
      d1.save(pdfFileName("pacientes", fechaEntrega));
      // Small delay so the second download is registered separately by the browser
      setTimeout(() => {
        const d2 = generateFabPdf(patients, fechaEntrega);
        d2.save(pdfFileName("fab", fechaEntrega));
        onToast("Ambos PDFs descargados", "ok");
      }, 400);
    } catch (e) {
      console.error(e);
      onToast("Error generando PDFs: " + e.message, "danger");
    }
  }

  function sendWhatsApp() {
    // 1) Descargar ambos PDFs primero (para que el usuario los adjunte en el chat).
    try {
      const d1 = generatePatientsPdf(patients, fechaEntrega);
      d1.save(pdfFileName("pacientes", fechaEntrega));
      setTimeout(() => {
        const d2 = generateFabPdf(patients, fechaEntrega);
        d2.save(pdfFileName("fab", fechaEntrega));
      }, 400);
    } catch (e) {
      console.error(e);
      onToast("Error generando PDFs: " + e.message, "danger");
      return;
    }
    // 2) Abrir WhatsApp Web con un mensaje pre-cargado.
    const fechaTxt = fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "";
    const msg =
      `Hola! Adjunto el lote PAMI del ${fechaTxt}.\n` +
      `${patients.length} pacientes · ${lines.length} lentes.\n` +
      `(Te paso los 2 PDFs que se descargaron recién: PACIENTES y GRADUACIONES)`;
    const url = "https://wa.me/?text=" + encodeURIComponent(msg);
    window.open(url, "_blank", "noopener");
    onToast("Adjuntá los PDFs en el chat de WhatsApp", "accent");
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal wide" role="dialog" aria-modal="true" style={{ width: "min(900px, calc(100vw - 32px))", height: "calc(100vh - 40px)" }}>
        <div className="modal-head">
          <h2>
            PDFs generados
            <small>{patients.length} pacientes · {lines.length} lentes a fabricar · entrega {fechaEntrega ? fechaEntrega.split("-").reverse().join("-") : "—"}</small>
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="pdf-tabs">
              <button className={tab === "pacientes" ? "active" : ""} onClick={() => setTab("pacientes")}>PDF 1 · Pacientes</button>
              <button className={tab === "fab" ? "active" : ""} onClick={() => setTab("fab")}>PDF 2 · Graduaciones</button>
            </div>
            <button className="icon-btn" onClick={onClose}><Icon.X /></button>
          </div>
        </div>

        <div className="pdf-canvas">
          {generating ? (
            <div style={{ display: "grid", placeItems: "center", padding: 80, color: "var(--text-muted)", textAlign: "center" }}>
              <Icon.Spinner />
              <div style={{ marginTop: 10, fontSize: 13 }}>Generando PDF…</div>
            </div>
          ) : tab === "pacientes" ? (
            <PdfPagePatients patients={patients} fechaEntrega={fechaEntrega} />
          ) : (
            <PdfPageFab patients={patients} fechaEntrega={fechaEntrega} />
          )}
        </div>

        <div className="modal-foot" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%" }}>
            <span className="hint">Descargá los PDFs y adjuntalos en WhatsApp al laboratorio.</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn" onClick={() => downloadOne(tab)}>
                <Icon.Download /> Descargar {tab === "pacientes" ? "PDF 1" : "PDF 2"}
              </button>
              <button className="btn" onClick={downloadBoth}>
                <Icon.Download /> Descargar ambos
              </button>
              <button className="btn btn-accent" onClick={sendWhatsApp}>
                <Icon.WhatsApp /> Enviar por WhatsApp
              </button>
            </div>
          </div>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 12, padding: "10px 12px",
            background: "var(--surface)",
            border: "1px dashed var(--border-strong)",
            borderRadius: 8,
          }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.45 }}>
              <b style={{ color: "var(--text)" }}>¿Lote enviado?</b> &nbsp;Limpiá la lista para empezar el lote del próximo mes. Los PDFs ya generados se pueden volver a descargar desde tu chat de WhatsApp.
            </div>
            {confirmClear ? (
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn btn-sm" onClick={() => setConfirmClear(false)}>Cancelar</button>
                <button
                  className="btn btn-sm"
                  style={{ background: "var(--danger)", color: "white", borderColor: "var(--danger)" }}
                  onClick={() => { onClearBatch && onClearBatch(); onClose(); }}
                >
                  <Icon.Check /> Sí, limpiar lote
                </button>
              </div>
            ) : (
              <button className="btn" onClick={() => setConfirmClear(true)} style={{ whiteSpace: "nowrap" }}>
                <Icon.Trash /> Comenzar nuevo lote
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

window.PdfPreviewModal = PdfPreviewModal;
