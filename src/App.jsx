import { useState, useEffect } from "react";

const META = 50000;
const META_REGATAS = 90000;

const MESES_PLAN = [
  { mes: "Jul 2026", proyectado: 11300, extraordinario: true },
  { mes: "Ago 2026", proyectado: 2360, extraordinario: false },
  { mes: "Sep 2026", proyectado: 2360, extraordinario: false },
  { mes: "Oct 2026", proyectado: 2360, extraordinario: false },
  { mes: "Nov 2026", proyectado: 13360, extraordinario: true },
  { mes: "Dic 2026", proyectado: 2360, extraordinario: false },
  { mes: "Ene 2027", proyectado: 2360, extraordinario: false },
  { mes: "Feb 2027", proyectado: 2360, extraordinario: false },
  { mes: "Mar 2027", proyectado: 32360, extraordinario: true },
];

const INITIAL_ENTRIES = [
  { id: 1, fecha: "Jul 2026", descripcion: "Aporte Meli (liberado)", monto: 7600 },
  { id: 2, fecha: "Jul 2026", descripcion: "Devolución Melissa", monto: 1600 },
  { id: 3, fecha: "Jul 2026", descripcion: "Flujo liberado + depósito", monto: 800 },
  { id: 4, fecha: "Jul 2026", descripcion: "Alquiler cochera", monto: 300 },
  { id: 5, fecha: "Jul 2026", descripcion: "Backup personal", monto: 1000 },
];

function fmt(n) {
  return "S/ " + Number(n).toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export default function App() {
  const [entries, setEntries] = useState(() => {
    try {
      const saved = window._trackerEntries;
      return saved || INITIAL_ENTRIES;
    } catch { return INITIAL_ENTRIES; }
  });

  const [form, setForm] = useState({ fecha: "Jul 2026", descripcion: "", monto: "" });
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState("resumen");
  const [deleteId, setDeleteId] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    window._trackerEntries = entries;
  }, [entries]);

  const total = entries.reduce((s, e) => s + Number(e.monto), 0);
  const pct = Math.min((total / META) * 100, 100);
  const faltante = Math.max(META - total, 0);

  function addEntry() {
    if (!form.descripcion || !form.monto || isNaN(form.monto)) return;
    const newEntry = {
      id: Date.now(),
      fecha: form.fecha,
      descripcion: form.descripcion,
      monto: Number(form.monto),
    };
    setEntries(prev => [...prev, newEntry]);
    setForm(f => ({ ...f, descripcion: "", monto: "" }));
    setShowForm(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function removeEntry(id) {
    setEntries(prev => prev.filter(e => e.id !== id));
    setDeleteId(null);
  }

  // Build acumulado por mes para el plan
  let acum = 0;
  const planConAcum = MESES_PLAN.map(m => {
    acum += m.proyectado;
    return { ...m, acumulado: acum };
  });

  // Agrupar entradas por mes
  const porMes = {};
  entries.forEach(e => {
    if (!porMes[e.fecha]) porMes[e.fecha] = [];
    porMes[e.fecha].push(e);
  });

  const mesesConMovimientos = Object.entries(porMes);

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: "#F7F5F0", minHeight: "100vh", padding: "20px 16px", maxWidth: 480, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", marginBottom: 4 }}>
          PLAN DE AHORRO PERSONAL
        </div>
        <div style={{ fontSize: 22, fontWeight: "bold", lineHeight: 1.2, marginBottom: 2 }}>Reposición de Ahorros</div>
        <div style={{ fontFamily: "monospace", fontSize: 11, color: "#888" }}>Jul 2026 → Mar 2027</div>
      </div>

      {/* Hero number */}
      <div style={{ background: "#1A1A1A", borderRadius: 16, padding: "24px 20px", marginBottom: 16 }}>
        <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#555", marginBottom: 8 }}>
          ACUMULADO TOTAL
        </div>
        <div style={{ fontSize: 36, fontWeight: "bold", color: "#C8A96E", marginBottom: 16 }}>
          {fmt(total)}
        </div>

        {/* Progress bar */}
        <div style={{ background: "#2A2A2A", borderRadius: 99, height: 10, marginBottom: 8, overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 99,
            background: "linear-gradient(90deg, #C8A96E, #A07840)",
            width: `${pct}%`,
            transition: "width 0.6s ease"
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "monospace", fontSize: 10 }}>
          <span style={{ color: "#C8A96E" }}>{pct.toFixed(1)}% completado</span>
          <span style={{ color: "#555" }}>Meta: {fmt(META)}</span>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <div style={{ flex: 1, background: "#222", borderRadius: 10, padding: "10px 14px" }}>
            <div style={{ fontFamily: "monospace", fontSize: 9, color: "#555", marginBottom: 2 }}>FALTANTE</div>
            <div style={{ fontSize: 16, fontWeight: "bold", color: faltante > 0 ? "#FF6B6B" : "#4CAF50" }}>{fmt(faltante)}</div>
          </div>
          <div style={{ flex: 1, background: "#222", borderRadius: 10, padding: "10px 14px" }}>
            <div style={{ fontFamily: "monospace", fontSize: 9, color: "#555", marginBottom: 2 }}>ENTRADAS</div>
            <div style={{ fontSize: 16, fontWeight: "bold", color: "#F7F5F0" }}>{entries.length}</div>
          </div>
        </div>
      </div>

      {/* Etapa 2 mini */}
      <div style={{ background: "white", border: "1px solid #E8E4DC", borderRadius: 12, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "0.1em" }}>META REGATAS (Etapa 2)</div>
          <div style={{ fontSize: 13, fontWeight: "bold", marginTop: 2 }}>S/ 50,000 + grati dic (×2) = S/ 90,000</div>
        </div>
        <div style={{ fontSize: 18, fontWeight: "bold", color: "#C8A96E" }}>S/ 90k</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", background: "white", border: "1px solid #E8E4DC", borderRadius: 10, padding: 4, marginBottom: 16, gap: 4 }}>
        {["resumen", "movimientos", "plan"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "8px 4px", border: "none", borderRadius: 8, cursor: "pointer",
            background: tab === t ? "#1A1A1A" : "transparent",
            color: tab === t ? "#C8A96E" : "#888",
            fontFamily: "monospace", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase",
            fontWeight: tab === t ? "bold" : "normal",
            transition: "all 0.15s"
          }}>
            {t === "resumen" ? "Resumen" : t === "movimientos" ? "Movimientos" : "Plan"}
          </button>
        ))}
      </div>

      {/* TAB: RESUMEN */}
      {tab === "resumen" && (
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
            POR MES
          </div>
          {mesesConMovimientos.map(([mes, movs]) => {
            const totalMes = movs.reduce((s, m) => s + Number(m.monto), 0);
            return (
              <div key={mes} style={{ background: "white", border: "1px solid #E8E4DC", borderRadius: 12, padding: "12px 16px", marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: "bold", fontSize: 14 }}>{mes}</div>
                  <div style={{ fontWeight: "bold", color: "#2A7A2A", fontSize: 15 }}>{fmt(totalMes)}</div>
                </div>
                <div style={{ marginTop: 8 }}>
                  {movs.map(m => (
                    <div key={m.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#666", padding: "3px 0", borderBottom: "1px dashed #F0EDE6" }}>
                      <span>{m.descripcion}</span>
                      <span style={{ color: "#2A7A2A" }}>{fmt(m.monto)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: MOVIMIENTOS */}
      {tab === "movimientos" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontFamily: "monospace", fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.12em" }}>
              TODOS LOS MOVIMIENTOS
            </div>
          </div>
          {entries.map(e => (
            <div key={e.id} style={{ background: "white", border: "1px solid #E8E4DC", borderRadius: 10, padding: "12px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: "bold" }}>{e.descripcion}</div>
                <div style={{ fontFamily: "monospace", fontSize: 10, color: "#888", marginTop: 2 }}>{e.fecha}</div>
              </div>
              <div style={{ fontWeight: "bold", color: "#2A7A2A", fontSize: 15, minWidth: 70, textAlign: "right" }}>{fmt(e.monto)}</div>
              <button onClick={() => setDeleteId(e.id)} style={{
                background: "none", border: "none", cursor: "pointer", color: "#CCC", fontSize: 16, padding: "0 4px",
                lineHeight: 1
              }}>×</button>
            </div>
          ))}
          {deleteId && (
            <div style={{ background: "#FFF3F3", border: "1px solid #FFD0D0", borderRadius: 10, padding: "12px 16px", marginBottom: 8 }}>
              <div style={{ fontSize: 13, marginBottom: 10 }}>¿Eliminar este movimiento?</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => removeEntry(deleteId)} style={{ flex: 1, background: "#FF6B6B", color: "white", border: "none", borderRadius: 8, padding: "8px", cursor: "pointer", fontWeight: "bold", fontSize: 13 }}>Eliminar</button>
                <button onClick={() => setDeleteId(null)} style={{ flex: 1, background: "#F0EDE6", border: "none", borderRadius: 8, padding: "8px", cursor: "pointer", fontSize: 13 }}>Cancelar</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: PLAN */}
      {tab === "plan" && (
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
            CRONOGRAMA PROYECTADO
          </div>
          {planConAcum.map((m, i) => {
            const real = porMes[m.mes]?.reduce((s, e) => s + Number(e.monto), 0) || null;
            const esExtraordinario = m.extraordinario;
            return (
              <div key={i} style={{
                background: "white",
                border: `1px solid ${esExtraordinario ? "#C8A96E" : "#E8E4DC"}`,
                borderRadius: 10, padding: "12px 16px", marginBottom: 8
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: "bold" }}>
                      {m.mes}
                      {esExtraordinario && <span style={{ background: "#FFF3DC", color: "#A07840", borderRadius: 99, fontFamily: "monospace", fontSize: 9, padding: "2px 7px", marginLeft: 6 }}>EXTRA</span>}
                    </div>
                    {real !== null && (
                      <div style={{ fontFamily: "monospace", fontSize: 10, color: "#2A7A2A", marginTop: 3 }}>
                        Real: {fmt(real)}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "monospace", fontSize: 11, color: "#888" }}>+{fmt(m.proyectado)}</div>
                    <div style={{ fontSize: 13, fontWeight: "bold", color: m.acumulado >= META ? "#2A7A2A" : "#1A1A1A", marginTop: 2 }}>
                      Acum: {fmt(m.acumulado)} {m.acumulado >= META ? "✓" : ""}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Botón agregar */}
      {showForm ? (
        <div style={{ background: "white", border: "1px solid #E8E4DC", borderRadius: 14, padding: "20px 16px", marginTop: 16 }}>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 14 }}>
            NUEVO INGRESO
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontFamily: "monospace", fontSize: 10, color: "#888", display: "block", marginBottom: 4 }}>MES</label>
            <select value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))}
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #E8E4DC", borderRadius: 8, fontSize: 14, background: "#F7F5F0" }}>
              {MESES_PLAN.map(m => <option key={m.mes} value={m.mes}>{m.mes}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontFamily: "monospace", fontSize: 10, color: "#888", display: "block", marginBottom: 4 }}>DESCRIPCIÓN</label>
            <input value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
              placeholder="Ej: Alquiler cochera, Viáticos, Melissa..."
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #E8E4DC", borderRadius: 8, fontSize: 14, background: "#F7F5F0", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontFamily: "monospace", fontSize: 10, color: "#888", display: "block", marginBottom: 4 }}>MONTO (S/)</label>
            <input type="number" value={form.monto} onChange={e => setForm(f => ({ ...f, monto: e.target.value }))}
              placeholder="0"
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #E8E4DC", borderRadius: 8, fontSize: 18, fontWeight: "bold", background: "#F7F5F0", boxSizing: "border-box" }} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={addEntry} style={{
              flex: 2, background: "#1A1A1A", color: "#C8A96E", border: "none", borderRadius: 10,
              padding: "12px", fontSize: 14, fontWeight: "bold", cursor: "pointer"
            }}>Registrar ingreso</button>
            <button onClick={() => setShowForm(false)} style={{
              flex: 1, background: "#F0EDE6", border: "none", borderRadius: 10,
              padding: "12px", fontSize: 14, cursor: "pointer"
            }}>Cancelar</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} style={{
          width: "100%", marginTop: 16, padding: "14px",
          background: "#1A1A1A", color: "#C8A96E",
          border: "none", borderRadius: 12, fontSize: 15, fontWeight: "bold",
          cursor: "pointer", letterSpacing: "0.02em"
        }}>
          + Agregar ingreso
        </button>
      )}

      {saved && (
        <div style={{ marginTop: 10, textAlign: "center", fontFamily: "monospace", fontSize: 11, color: "#2A7A2A" }}>
          ✓ Guardado
        </div>
      )}

      <div style={{ fontFamily: "monospace", fontSize: 9, color: "#AAA", textAlign: "center", marginTop: 24, letterSpacing: "0.08em" }}>
        Los datos se mantienen mientras no cierres esta ventana
      </div>
    </div>
  );
}
