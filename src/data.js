/* global window */
// Seed data for lote 13-04-2026 — 23 patients
// All exported to window for cross-script access.

const SEED_PATIENTS = [
  { id: "p01",  orden: "971", dni: "8.122.842",  nombre: "MANSILLA JUAN JULIAN",        tipoGrad: "Lejos y Cerca", lejos_od: { esf:"+2.00", cil:"",      eje:"" }, lejos_oi: { esf:"-0.50", cil:"-1.50", eje:"87" }, cerca_od: { esf:"+4.75", cil:"", eje:"" }, cerca_oi: { esf:"+2.25", cil:"-1.50", eje:"87" }, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714960800000 },
  { id: "p02",  orden: "972", dni: "10.422.108", nombre: "GOMEZ MARIA ESTHER",          tipoGrad: "Bifocal",       lejos_od: { esf:"-1.25", cil:"-0.75", eje:"180"}, lejos_oi: { esf:"-1.50", cil:"-0.50", eje:"175"}, cerca_od: { esf:"+1.25", cil:"-0.75", eje:"180"}, cerca_oi: { esf:"+1.00", cil:"-0.50", eje:"175"}, observaciones: "Cristal antirreflejo", optica: "OPTICBANDA",       createdAt: 1714961100000 },
  { id: "p03",  orden: "973", dni: "12.845.901", nombre: "RODRIGUEZ HECTOR OMAR",       tipoGrad: "Solo Cerca",    lejos_od: { esf:"",      cil:"",      eje:"" }, lejos_oi: { esf:"",      cil:"",      eje:"" }, cerca_od: { esf:"+2.50", cil:"", eje:"" }, cerca_oi: { esf:"+2.50", cil:"", eje:"" },                observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714961400000 },
  { id: "p04",  orden: "974", dni: "5.901.288",  nombre: "PEREZ ANA BEATRIZ",            tipoGrad: "Lejos y Cerca", lejos_od: { esf:"-3.00", cil:"-1.00", eje:"90" }, lejos_oi: { esf:"-2.75", cil:"-1.25", eje:"95" }, cerca_od: { esf:"-1.00", cil:"-1.00", eje:"90" }, cerca_oi: { esf:"-0.75", cil:"-1.25", eje:"95" }, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714961700000 },
  { id: "p05",  orden: "975", dni: "14.302.005", nombre: "FERNANDEZ CARLOS ALBERTO",    tipoGrad: "Solo Lejos",    lejos_od: { esf:"-4.50", cil:"",      eje:"" }, lejos_oi: { esf:"-4.25", cil:"-0.50", eje:"170"}, cerca_od: { esf:"",      cil:"",  eje:"" }, cerca_oi: { esf:"",      cil:"",  eje:"" },                observaciones: "Marco rectangular", optica: "OPTICA DE LA ROSA", createdAt: 1714962000000 },
  { id: "p06",  orden: "976", dni: "9.788.451",  nombre: "ALVAREZ ROSA MARGARITA",       tipoGrad: "Lejos y Cerca", lejos_od: { esf:"+1.50", cil:"",      eje:"" }, lejos_oi: { esf:"+1.50", cil:"",      eje:"" }, cerca_od: { esf:"+3.50", cil:"", eje:"" }, cerca_oi: { esf:"+3.50", cil:"", eje:"" },                observaciones: "", optica: "OPTICBANDA",       createdAt: 1714962300000 },
  { id: "p07",  orden: "977", dni: "11.230.876", nombre: "LOPEZ JORGE EDUARDO",          tipoGrad: "Bifocal",       lejos_od: { esf:"-2.00", cil:"-0.50", eje:"180"}, lejos_oi: { esf:"-2.25", cil:"-0.75", eje:"175"}, cerca_od: { esf:"+0.50", cil:"-0.50", eje:"180"}, cerca_oi: { esf:"+0.25", cil:"-0.75", eje:"175"}, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714962600000 },
  { id: "p08",  orden: "978", dni: "7.554.122",  nombre: "RAMIREZ NORMA SUSANA",         tipoGrad: "Solo Cerca",    lejos_od: { esf:"",      cil:"",      eje:"" }, lejos_oi: { esf:"",      cil:"",      eje:"" }, cerca_od: { esf:"+3.00", cil:"-0.50", eje:"90"}, cerca_oi: { esf:"+3.00", cil:"-0.50", eje:"90"}, observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714962900000 },
  { id: "p09",  orden: "979", dni: "13.901.554", nombre: "MARTINEZ DIEGO HERNAN",        tipoGrad: "Solo Lejos",    lejos_od: { esf:"-1.75", cil:"-0.25", eje:"5"  }, lejos_oi: { esf:"-1.50", cil:"",      eje:"" }, cerca_od: { esf:"",      cil:"", eje:"" }, cerca_oi: { esf:"",      cil:"", eje:"" },                  observaciones: "", optica: "OPTICBANDA",       createdAt: 1714963200000 },
  { id: "p10",  orden: "980", dni: "10.001.473", nombre: "DIAZ MIRTA GRACIELA",          tipoGrad: "Lejos y Cerca", lejos_od: { esf:"+0.75", cil:"-1.00", eje:"60" }, lejos_oi: { esf:"+0.50", cil:"-1.00", eje:"120"}, cerca_od: { esf:"+2.75", cil:"-1.00", eje:"60" }, cerca_oi: { esf:"+2.50", cil:"-1.00", eje:"120"}, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714963500000 },
  { id: "p11",  orden: "981", dni: "6.732.099",  nombre: "SOSA OSCAR RAMON",             tipoGrad: "Bifocal",       lejos_od: { esf:"-0.75", cil:"",      eje:"" }, lejos_oi: { esf:"-1.00", cil:"-0.25", eje:"90" }, cerca_od: { esf:"+1.75", cil:"",      eje:"" }, cerca_oi: { esf:"+1.50", cil:"-0.25", eje:"90" }, observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714963800000 },
  { id: "p12",  orden: "982", dni: "12.084.553", nombre: "TORRES SILVIA NOEMI",          tipoGrad: "Solo Cerca",    lejos_od: { esf:"",      cil:"",      eje:"" }, lejos_oi: { esf:"",      cil:"",      eje:"" }, cerca_od: { esf:"+2.00", cil:"",      eje:"" }, cerca_oi: { esf:"+2.00", cil:"",      eje:"" },                observaciones: "", optica: "OPTICBANDA",       createdAt: 1714964100000 },
  { id: "p13",  orden: "983", dni: "8.992.301",  nombre: "ROMERO ELENA BEATRIZ",         tipoGrad: "Lejos y Cerca", lejos_od: { esf:"-2.50", cil:"-1.50", eje:"15" }, lejos_oi: { esf:"-2.25", cil:"-1.25", eje:"165"}, cerca_od: { esf:"-0.50", cil:"-1.50", eje:"15" }, cerca_oi: { esf:"-0.25", cil:"-1.25", eje:"165"}, observaciones: "Lentes de descanso", optica: "OPTICBANDA", createdAt: 1714964400000 },
  { id: "p14",  orden: "984", dni: "11.776.892", nombre: "GUTIERREZ RAUL SEBASTIAN",     tipoGrad: "Solo Lejos",    lejos_od: { esf:"-3.50", cil:"-0.75", eje:"180"}, lejos_oi: { esf:"-3.50", cil:"-0.75", eje:"180"}, cerca_od: { esf:"",      cil:"", eje:"" }, cerca_oi: { esf:"",      cil:"", eje:"" },                  observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714964700000 },
  { id: "p15",  orden: "985", dni: "9.230.776",  nombre: "RUIZ MARTA ISABEL",            tipoGrad: "Lejos y Cerca", lejos_od: { esf:"+0.25", cil:"",      eje:"" }, lejos_oi: { esf:"+0.50", cil:"",      eje:"" }, cerca_od: { esf:"+2.75", cil:"",      eje:"" }, cerca_oi: { esf:"+3.00", cil:"",      eje:"" },                observaciones: "", optica: "OPTICBANDA",       createdAt: 1714965000000 },
  { id: "p16",  orden: "986", dni: "13.451.099", nombre: "GIMENEZ NESTOR DANIEL",        tipoGrad: "Solo Cerca",    lejos_od: { esf:"",      cil:"",      eje:"" }, lejos_oi: { esf:"",      cil:"",      eje:"" }, cerca_od: { esf:"+1.50", cil:"-0.25", eje:"45" }, cerca_oi: { esf:"+1.50", cil:"",      eje:"" }, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714965300000 },
  { id: "p17",  orden: "987", dni: "7.882.405",  nombre: "MOLINA ANA MARIA",             tipoGrad: "Bifocal",       lejos_od: { esf:"-1.50", cil:"-1.00", eje:"100"}, lejos_oi: { esf:"-1.75", cil:"-0.75", eje:"80" }, cerca_od: { esf:"+1.00", cil:"-1.00", eje:"100"}, cerca_oi: { esf:"+0.75", cil:"-0.75", eje:"80" }, observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714965600000 },
  { id: "p18",  orden: "988", dni: "10.554.882", nombre: "CASTRO ROBERTO ENRIQUE",       tipoGrad: "Solo Lejos",    lejos_od: { esf:"-2.25", cil:"",      eje:"" }, lejos_oi: { esf:"-2.50", cil:"-0.50", eje:"90" }, cerca_od: { esf:"",      cil:"", eje:"" }, cerca_oi: { esf:"",      cil:"", eje:"" },                  observaciones: "", optica: "OPTICBANDA",       createdAt: 1714965900000 },
  { id: "p19",  orden: "989", dni: "11.230.443", nombre: "VARELA SUSANA MABEL",          tipoGrad: "Lejos y Cerca", lejos_od: { esf:"+1.00", cil:"-0.50", eje:"170"}, lejos_oi: { esf:"+1.00", cil:"-0.50", eje:"170"}, cerca_od: { esf:"+3.25", cil:"-0.50", eje:"170"}, cerca_oi: { esf:"+3.25", cil:"-0.50", eje:"170"}, observaciones: "", optica: "OPTICBANDA",       createdAt: 1714966200000 },
  { id: "p20",  orden: "990", dni: "8.443.221",  nombre: "BENITEZ LUIS HORACIO",         tipoGrad: "Bifocal",       lejos_od: { esf:"-2.75", cil:"-0.50", eje:"165"}, lejos_oi: { esf:"-2.50", cil:"-0.50", eje:"15" }, cerca_od: { esf:"-0.25", cil:"-0.50", eje:"165"}, cerca_oi: { esf:"+0.00", cil:"-0.50", eje:"15" }, observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714966500000 },
  { id: "p21", orden: "3027", dni: "5.221.099",  nombre: "ACOSTA TERESA NORMA",          tipoGrad: "Solo Cerca",    lejos_od: { esf:"",      cil:"",      eje:"" }, lejos_oi: { esf:"",      cil:"",      eje:"" }, cerca_od: { esf:"+4.00", cil:"",      eje:"" }, cerca_oi: { esf:"+4.00", cil:"-0.25", eje:"90" }, observaciones: "Reposición", optica: "OPTICBANDA",       createdAt: 1714966800000 },
  { id: "p22", orden: "3077", dni: "6.998.221",  nombre: "VEGA HUGO ALBERTO",            tipoGrad: "Lejos y Cerca", lejos_od: { esf:"-0.25", cil:"-0.75", eje:"180"}, lejos_oi: { esf:"-0.50", cil:"-0.50", eje:"180"}, cerca_od: { esf:"+1.75", cil:"-0.75", eje:"180"}, cerca_oi: { esf:"+1.50", cil:"-0.50", eje:"180"}, observaciones: "", optica: "OPTICA DE LA ROSA", createdAt: 1714967100000 },
  { id: "p23", orden: "3084", dni: "12.992.553", nombre: "CARDOZO MARCELO DARIO",        tipoGrad: "Solo Lejos",    lejos_od: { esf:"-5.25", cil:"-1.00", eje:"15" }, lejos_oi: { esf:"-5.00", cil:"-1.00", eje:"165"}, cerca_od: { esf:"",      cil:"",      eje:"" }, cerca_oi: { esf:"",      cil:"",      eje:"" },                observaciones: "Alto índice", optica: "OPTICBANDA",       createdAt: 1714967400000 },
];

// Compute "1 PAR" / "½ PAR" line items for the manufacturing PDF.
function buildFabricationLines(patients) {
  const lines = [];
  function fmtSph(v) {
    if (!v) return "";
    let n = String(v).trim();
    if (n === "") return "";
    if (!/^[+-]/.test(n)) n = "+" + n;
    return n;
  }
  function fmtLens(eye) {
    const esf = fmtSph(eye.esf);
    if (!esf) return null;
    const cil = (eye.cil || "").trim();
    const eje = (eye.eje || "").trim();
    if (!cil && !eje) {
      return `ESF ${esf}`;
    }
    const cilFmt = cil && !/^[+-]/.test(cil) ? "+" + cil : cil;
    return `${esf}  ${cilFmt}  x ${eje}`;
  }
  function eyesEqual(a, b) {
    return (a.esf||"") === (b.esf||"") && (a.cil||"") === (b.cil||"") && (a.eje||"") === (b.eje||"");
  }
  function pushPair(od, oi) {
    const ldOd = fmtLens(od); const ldOi = fmtLens(oi);
    if (!ldOd && !ldOi) return;
    if (ldOd && ldOi && eyesEqual(od, oi)) {
      lines.push({ par: "1 PAR",  spec: ldOd });
    } else {
      if (ldOd) lines.push({ par: "½ PAR", spec: ldOd });
      if (ldOi) lines.push({ par: "½ PAR", spec: ldOi });
    }
  }
  patients.forEach(p => {
    if (p.tipoGrad === "Lejos y Cerca" || p.tipoGrad === "Bifocal" || p.tipoGrad === "Solo Lejos") {
      pushPair(p.lejos_od, p.lejos_oi);
    }
    if (p.tipoGrad === "Lejos y Cerca" || p.tipoGrad === "Bifocal" || p.tipoGrad === "Solo Cerca") {
      pushPair(p.cerca_od, p.cerca_oi);
    }
  });
  return lines;
}

function fmtEye(eye) {
  const e = (eye.esf || "").trim();
  const c = (eye.cil || "").trim();
  const a = (eye.eje || "").trim();
  if (!e && !c && !a) return "—";
  if (!c && !a) return e || "—";
  return `${e || ""}  ${c || ""} ${a ? "x"+a : ""}`.trim();
}

function shortGrad(p) {
  // one-line summary for the row
  const main = p.tipoGrad === "Solo Cerca" ? p.cerca_od : p.lejos_od;
  return fmtEye(main);
}

window.SEED_PATIENTS = SEED_PATIENTS;
window.buildFabricationLines = buildFabricationLines;
window.fmtEye = fmtEye;
window.shortGrad = shortGrad;
