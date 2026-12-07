import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, Link, Navigate } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { Badge, Modal, Campo, EstadoVacio } from "../../shared/ui";

export default function DetalleInventarioPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabInicial = searchParams.get("tab") || "unidades";

  const { equipos, unidades, solicitudes, usuarios, acciones } = useAlmacen();
  const equipo = equipos.find((e) => e.id === id);

  const [tab, setTab] = useState(tabInicial);
  const [modalNuevaUnidad, setModalNuevaUnidad] = useState(false);
  const [codigoUnidad, setCodigoUnidad] = useState("");
  const [ubicacionUnidad, setUbicacionUnidad] = useState("Almacén H-102");
  const [errorUnidad, setErrorUnidad] = useState("");

  const [modalEstado, setModalEstado] = useState(null);
  const [nuevoEstado, setNuevoEstado] = useState("disponible");
  const [motivoEstado, setMotivoEstado] = useState("");

  const [cond, setCond] = useState({
    diasMaximos: equipo?.condiciones?.diasMaximos || 7,
    requiereDocente: Boolean(equipo?.condiciones?.requiereDocente),
    renovable: equipo?.condiciones?.renovable ?? true,
    penalidadDia: equipo?.condiciones?.penalidadDia || 15,
  });

  useEffect(() => {
    if (!equipo) return;
    setCond({
      diasMaximos: equipo.condiciones?.diasMaximos || 7,
      requiereDocente: Boolean(equipo.condiciones?.requiereDocente),
      renovable: equipo.condiciones?.renovable ?? true,
      penalidadDia: equipo.condiciones?.penalidadDia || 15,
    });
  }, [equipo]);

  if (!equipo) return <Navigate to="/404" replace />;

  const susUnidades = unidades.filter((u) => u.equipoId === equipo.id);
  const historial = solicitudes.filter((s) => s.equipoId === equipo.id);
  const foto = (equipo.imagenUrl || "").replace(/^\/public/, "");

  const cambiarTab = (t) => {
    setTab(t);
    setSearchParams({ tab: t });
  };

  const guardarNuevaUnidad = async (e) => {
    e.preventDefault();
    setErrorUnidad("");
    if (!codigoUnidad.trim()) {
      setErrorUnidad("El código es obligatorio.");
      return;
    }
    try {
      await acciones.crearUnidad(equipo.id, { codigo: codigoUnidad, ubicacion: ubicacionUnidad });
      setModalNuevaUnidad(false);
      setCodigoUnidad("");
    } catch (err) {
      setErrorUnidad(err.message);
    }
  };

  const guardarEstadoUnidad = async (e) => {
    e.preventDefault();
    try {
      await acciones.cambiarEstadoUnidad(modalEstado.codigo, nuevoEstado, motivoEstado || nuevoEstado);
    } catch (err) {
      acciones.notificar(err.message, 'error');
    }
    setModalEstado(null);
  };

  const guardarCondiciones = async (e) => {
    e.preventDefault();
    try {
      await acciones.actualizarEquipo(equipo.id, {
      condiciones: {
        diasMaximos: Number(cond.diasMaximos) || 7,
        requiereDocente: cond.requiereDocente,
        renovable: cond.renovable,
        penalidadDia: Number(cond.penalidadDia) || 10,
      },
    });
    } catch (err) {
      acciones.notificar(err.message, 'error');
    }
  };

  const estiloInput = { width: "100%", minHeight: "40px", padding: "8px 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ fontSize: "0.85rem", color: "var(--color-texto-secundario)" }}>
        <Link to="/encargado/inventario" style={{ color: "var(--color-primario)" }}>Inventario</Link> / {equipo.categoria} / <strong>{equipo.nombre}</strong>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", background: "var(--color-superficie)", padding: "20px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "var(--radio)", overflow: "hidden", backgroundColor: "#EEF2F3" }}>
            {foto && <img src={foto} alt={equipo.nombre} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          </div>
          <div>
            <h1>{equipo.nombre}</h1>
            <p style={{ color: "var(--color-texto-secundario)", fontSize: "0.9rem" }}>
              {equipo.marca} · {equipo.modelo} · {susUnidades.length} unidades registradas
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link to={"/encargado/inventario/" + equipo.id + "/editar"} className="btn btn-secundario">Editar equipo</Link>
          <button type="button" className="btn btn-primario" onClick={() => setModalNuevaUnidad(true)}>+ Nueva unidad</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--color-borde)" }}>
        {[["unidades", "Unidades (" + susUnidades.length + ")"], ["condiciones", "Condiciones del préstamo"], ["historial", "Historial (" + historial.length + ")"]].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => cambiarTab(k)}
            style={{
              padding: "10px 16px",
              background: "none",
              border: "none",
              borderBottom: tab === k ? "3px solid var(--color-primario)" : "3px solid transparent",
              color: tab === k ? "var(--color-primario)" : "var(--color-texto-secundario)",
              fontSize: "0.9375rem",
              fontWeight: tab === k ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "unidades" && (
        susUnidades.length === 0 ? (
          <EstadoVacio
            titulo="Este equipo aún no tiene unidades"
            descripcion="Registra al menos una unidad con su código de inventario para que aparezca en el catálogo."
            accion={<button type="button" className="btn btn-primario" onClick={() => setModalNuevaUnidad(true)}>+ Nueva unidad</button>}
          />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla-base">
              <thead>
                <tr><th>Código</th><th>Ubicación</th><th>Estado</th><th>Observaciones</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {susUnidades.map((u) => (
                  <tr key={u.codigo}>
                    <td className="codigo-mono" style={{ fontWeight: 600 }}>{u.codigo}</td>
                    <td>{u.ubicacion}</td>
                    <td><Badge variante={u.estado}>{u.estado}</Badge></td>
                    <td style={{ color: "var(--color-texto-secundario)" }}>{u.motivoEstado || "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secundario"
                        style={{ minHeight: "40px", padding: "0 12px", fontSize: "0.85rem" }}
                        onClick={() => { setModalEstado(u); setNuevoEstado(u.estado); setMotivoEstado(u.motivoEstado || ""); }}
                      >
                        Cambiar estado
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "condiciones" && (
        <form onSubmit={guardarCondiciones} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }} className="grid-dos-columnas">
          <div style={{ background: "var(--color-superficie)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", padding: "24px" }}>
            <h3 style={{ marginBottom: "16px" }}>Parámetros del préstamo</h3>
            <Campo label="Duración máxima (días calendario)">
              <input type="number" min={1} max={30} style={estiloInput} value={cond.diasMaximos} onChange={(e) => setCond({ ...cond, diasMaximos: e.target.value })} />
            </Campo>
            <Campo label="Penalidad por día de retraso (S/)">
              <input type="number" min={0} style={estiloInput} value={cond.penalidadDia} onChange={(e) => setCond({ ...cond, penalidadDia: e.target.value })} />
            </Campo>
            <label style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "10px", cursor: "pointer" }}>
              <input type="checkbox" checked={cond.requiereDocente} onChange={(e) => setCond({ ...cond, requiereDocente: e.target.checked })} />
              <span>Requiere autorización del docente</span>
            </label>
            <label style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px", cursor: "pointer" }}>
              <input type="checkbox" checked={cond.renovable} onChange={(e) => setCond({ ...cond, renovable: e.target.checked })} />
              <span>Admite renovación</span>
            </label>
            <button type="submit" className="btn btn-primario">Guardar condiciones</button>
          </div>

          <div style={{ background: "var(--color-superficie)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", padding: "24px" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-texto-secundario)", marginBottom: "8px" }}>VISTA PREVIA PARA EL ESTUDIANTE</div>
            <div style={{ padding: "16px", background: "var(--color-fondo)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", lineHeight: 1.6 }}>
              <strong>Condiciones de este equipo</strong>
              <p style={{ marginTop: "6px", fontSize: "0.9rem" }}>
                Préstamo de hasta <strong>{cond.diasMaximos} días calendario</strong>.{' '}
                {cond.requiereDocente ? 'Requiere la autorización del docente del curso asociado.' : 'No requiere autorización docente adicional.'}{' '}
                {cond.renovable ? 'Admite renovación si no hay lista de espera.' : 'No admite renovación.'}{' '}
                El retraso genera una penalidad de <strong>S/ {Number(cond.penalidadDia).toFixed(2)} por día</strong>.
              </p>
            </div>
          </div>
        </form>
      )}

      {tab === "historial" && (
        historial.length === 0 ? (
          <EstadoVacio titulo="Sin movimientos registrados" descripcion="Aún no hay solicitudes ni préstamos para este equipo." />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla-base">
              <thead>
                <tr><th>Código</th><th>Estudiante</th><th>Unidad</th><th>Fechas</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {historial.map((h) => {
                  const est = usuarios.find((u) => u.id === h.estudianteId);
                  return (
                    <tr key={h.id}>
                      <td className="codigo-mono">{h.codigoPrestamo || h.id}</td>
                      <td>{est?.nombre || h.estudianteId}</td>
                      <td className="codigo-mono">{h.unidadCodigo || "—"}</td>
                      <td className="codigo-mono">{h.fechaInicio} → {h.fechaFin}</td>
                      <td><Badge variante={h.estado}>{h.estado}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}

      <Modal abierto={modalNuevaUnidad} titulo="Registrar nueva unidad" onCerrar={() => setModalNuevaUnidad(false)}>
        <form onSubmit={guardarNuevaUnidad}>
          <Campo label="Código de inventario" obligatorio error={errorUnidad}>
            <input type="text" style={{ ...estiloInput, fontFamily: "var(--fuente-mono)" }} placeholder="Ej: INV-OSC-0047" value={codigoUnidad} onChange={(e) => setCodigoUnidad(e.target.value)} />
          </Campo>
          <Campo label="Ubicación" obligatorio>
            <input type="text" style={estiloInput} value={ubicacionUnidad} onChange={(e) => setUbicacionUnidad(e.target.value)} />
          </Campo>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button type="button" className="btn btn-secundario" onClick={() => setModalNuevaUnidad(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primario">Agregar unidad</button>
          </div>
        </form>
      </Modal>

      <Modal abierto={Boolean(modalEstado)} titulo={"Cambiar estado · " + (modalEstado?.codigo || "")} onCerrar={() => setModalEstado(null)}>
        <form onSubmit={guardarEstadoUnidad}>
          <Campo label="Nuevo estado">
            <select style={estiloInput} value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
              <option value="disponible">Disponible</option>
              <option value="mantenimiento">Mantenimiento</option>
              <option value="prestada">Prestada</option>
              <option value="baja">Dada de baja</option>
            </select>
          </Campo>
          <Campo label="Motivo u observación">
            <textarea rows={3} style={estiloInput} value={motivoEstado} onChange={(e) => setMotivoEstado(e.target.value)} placeholder="Describe el motivo del cambio de estado..." />
          </Campo>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button type="button" className="btn btn-secundario" onClick={() => setModalEstado(null)}>Cancelar</button>
            <button type="submit" className="btn btn-primario">Guardar estado</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
