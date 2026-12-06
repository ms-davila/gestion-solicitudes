import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
import { DialogoConfirmacion } from "../../shared/ui/DialogoConfirmacion";
import "../../styles/catalogo/missolicitudes.css";

function formatear(ymd) {
  if (!ymd || !ymd.includes("-")) return ymd || "";
  const [y, m, d] = ymd.split("-");
  return d + "/" + m + "/" + y;
}

export default function MisSolicitudes() {
  const { solicitudes, equipos, usuarioActual, acciones } = useAlmacen();
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [detalleModal, setDetalleModal] = useState(null);
  const [solicitudARetirar, setSolicitudARetirar] = useState(null);

  const misSolicitudes = useMemo(() => {
    return solicitudes
      .filter((s) => !s.esReservaTabla && String(s.estudianteId) === String(usuarioActual?.id))
      .map((s) => {
        const eq = equipos.find((e) => String(e.id) === String(s.equipoId));
        return { ...s, nombreEquipo: eq ? eq.nombre : s.equipoId };
      });
  }, [solicitudes, equipos, usuarioActual]);

  const filtradas = useMemo(() => {
    return misSolicitudes.filter((s) => {
      if (filtroEstado !== "todos" && s.estado !== filtroEstado) return false;
      const fIni = String(s.fechaInicio || "").slice(0, 10);
      const fFin = String(s.fechaFin || "").slice(0, 10);
      if (fechaInicio && fIni < fechaInicio) return false;
      if (fechaFin && fFin > fechaFin) return false;
      return true;
    });
  }, [misSolicitudes, filtroEstado, fechaInicio, fechaFin]);

  const pendientes = misSolicitudes.filter((s) => s.estado === "enviada").length;
  const aprobadas = misSolicitudes.filter((s) => s.estado === "aprobada").length;
  const historial = misSolicitudes.filter((s) => s.estado === "devuelta" || s.estado === "rechazada").length;

  return (
    <div className="solicitudes-page">
      <div className="solicitudes-main">
        <section className="cabezal">
          <div className="titular">
            <h1>Mis Solicitudes</h1>
            <p>{pendientes} pendientes · {aprobadas} aprobadas · {historial} en el historial</p>
          </div>

          <div className="filtros">
            <div className="select-custom">
              <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="todos">Todos</option>
                <option value="enviada">Enviada</option>
                <option value="aprobada">Aprobada</option>
                <option value="entregada">Entregada</option>
                <option value="devuelta">Devuelta</option>
                <option value="rechazada">Rechazada</option>
              </select>
            </div>
            <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} style={{ height: "40px", padding: "0 10px", border: "1px solid var(--border)", borderRadius: "4px" }} />
            <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} style={{ height: "40px", padding: "0 10px", border: "1px solid var(--border)", borderRadius: "4px" }} />
          </div>
        </section>

        {filtradas.length === 0 ? (
          <EstadoVacio
            titulo="Aún no tienes solicitudes"
            descripcion="Busca un equipo en el catálogo y solicita tu primer préstamo."
            accion={<Link to="/catalogo" className="btn btn-primario">Ir al catálogo</Link>}
          />
        ) : (
          <section className="tabla">
            <table>
              <thead>
                <tr><th>EQUIPO Y CURSO</th><th>FECHAS</th><th>UNIDAD ASIGNADA</th><th>ESTADO</th><th>ACCIÓN</th></tr>
              </thead>
              <tbody>
                {filtradas.map((sol) => (
                  <tr key={sol.id}>
                    <td>
                      <div className="equipo-title">{sol.nombreEquipo}</div>
                      <div className="equipo-sub">{sol.curso}</div>
                    </td>
                    <td className="col-fecha">{formatear(sol.fechaInicio)} <span>→</span> {formatear(sol.fechaFin)}</td>
                    <td className={sol.unidadCodigo ? "col-codigo" : "text-muted"}>{sol.unidadCodigo || "Pendiente de asignar"}</td>
                    <td><span className={"badge badge-" + sol.estado}>{sol.estado}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                        {sol.estado === "enviada" && (
                          <button type="button" onClick={() => setSolicitudARetirar(sol)} className="btn-action danger" style={{ background: "none", border: "none", padding: 0 }}>
                            Retirar solicitud
                          </button>
                        )}
                        {(sol.estado === "entregada" || sol.estado === "devuelta") && (
                          <Link to={"/constancia/" + sol.id} className="btn-action primary">Ver constancia</Link>
                        )}
                        {sol.estado === "rechazada" && (
                          <button type="button" onClick={() => setDetalleModal(sol)} className="btn-action danger" style={{ background: "none", border: "none", padding: 0 }}>
                            Ver motivo
                          </button>
                        )}
                        {sol.estado === "aprobada" && (
                          <button type="button" onClick={() => setDetalleModal(sol)} className="btn-action primary" style={{ background: "none", border: "none", padding: 0 }}>
                            Ver detalle
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {detalleModal && (
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(18,33,31,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setDetalleModal(null)}>
            <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "4px", maxWidth: "460px", width: "90%", boxShadow: "var(--sombra-modal)" }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ marginBottom: "12px" }}>{detalleModal.nombreEquipo}</h3>
              <p style={{ fontSize: "0.9rem", marginBottom: "8px" }}><strong>Motivo:</strong> {detalleModal.motivo}</p>
              {detalleModal.motivoResolucion && <p style={{ fontSize: "0.9rem" }}><strong>Resolución:</strong> {detalleModal.motivoResolucion}</p>}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
                <button type="button" className="btn btn-primario" onClick={() => setDetalleModal(null)}>Cerrar</button>
              </div>
            </div>
          </div>
        )}

        <DialogoConfirmacion
          abierto={Boolean(solicitudARetirar)}
          titulo="Retirar solicitud"
          mensaje={"¿Confirmas que deseas retirar tu solicitud para «" + (solicitudARetirar?.nombreEquipo || "") + "»?"}
          textoConfirmar="Sí, retirar"
          onCancelar={() => setSolicitudARetirar(null)}
          onConfirmar={async () => {
            try {
              await acciones.retirarSolicitud(solicitudARetirar.id);
            } catch (err) {
              acciones.notificar(err.message, 'error');
            }
            setSolicitudARetirar(null);
          }}
        />
      </div>
    </div>
  );
}
