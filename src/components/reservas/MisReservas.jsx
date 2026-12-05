import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
import ModalCancelacion from "./ModalCancelacion.jsx";
import "../../styles/reservas/MisReservas.css";

export default function MisReservas() {
  const navigate = useNavigate();
  const { solicitudes, equipos, usuarioActual, acciones } = useAlmacen();
  const [filtro, setFiltro] = useState("Todas");
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);

  const misReservas = useMemo(() => {
    return solicitudes
      .filter((s) => s.esReservaTabla && String(s.estudianteId) === String(usuarioActual?.id))
      .map((s) => {
        const eq = equipos.find((e) => String(e.id) === String(s.equipoId));
        const fIni = String(s.fechaInicio || "").slice(0, 10);
        const fFin = String(s.fechaFin || "").slice(0, 10);
        const tieneSolicitudPendiente = solicitudes.some(
          (sol) =>
            !sol.esReservaTabla &&
            String(sol.estudianteId) === String(usuarioActual?.id) &&
            String(sol.equipoId) === String(s.equipoId) &&
            sol.estado === "enviada" &&
            fIni <= String(sol.fechaFin || "").slice(0, 10) &&
            fFin >= String(sol.fechaInicio || "").slice(0, 10)
        );
        return {
          ...s,
          equipo: eq?.nombre || s.equipoId,
          inicio: s.fechaInicio,
          fin: s.fechaFin,
          tieneSolicitudPendiente,
        };
      });
  }, [solicitudes, equipos, usuarioActual]);

  const filtradas = misReservas.filter((r) => filtro === "Todas" || r.estado === filtro);

  const puestoCola = (res) => {
    if (res.estado !== "lista_espera") return "—";
    const cola = solicitudes.filter((s) => s.estado === "lista_espera" && s.equipoId === res.equipoId);
    const idx = cola.findIndex((s) => s.id === res.id);
    return "puesto " + (idx + 1) + " de " + cola.length;
  };

  return (
    <div className="mis-page">
      <div className="mis-main">
        <div className="mis-encabezado">
          <div>
            <h1>Mis reservas</h1>
            <p>{misReservas.filter((r) => r.estado === "confirmada").length} confirmadas · {misReservas.filter((r) => r.estado === "lista_espera").length} en lista de espera</p>
          </div>
          <Link to="/calendario" className="mis-nueva">+ Nueva reserva</Link>
        </div>

        {filtradas.length === 0 ? (
          <EstadoVacio
            titulo="No tienes reservas"
            descripcion="Revisa el calendario de ocupación de un equipo y reserva con anticipación."
            accion={<Link to="/calendario" className="btn btn-primario">Ver calendario</Link>}
          />
        ) : (
          <section className="mis-tarjeta">
            <div className="mis-filtros">
              <label htmlFor="filtro-reservas">Filtrar por estado:</label>
              <select id="filtro-reservas" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                <option value="Todas">Todas</option>
                <option value="confirmada">Confirmadas</option>
                <option value="lista_espera">En espera</option>
                <option value="completada">Completadas</option>
                <option value="cancelada">Canceladas</option>
              </select>
            </div>

            <div className="mis-tabla-contenedor">
              <table className="mis-tabla">
                <thead>
                  <tr><th>Equipo</th><th>Rango</th><th>Estado</th><th>Lista de espera</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                  {filtradas.map((reserva) => (
                    <tr key={reserva.id}>
                      <td>{reserva.equipo}</td>
                      <td className="codigo-mono">{reserva.inicio} → {reserva.fin}</td>
                      <td>
                        <span className={"mis-estado mis-" + (reserva.estado === "confirmada" ? "confirmada" : reserva.estado === "lista_espera" ? "en-espera" : reserva.estado === "completada" ? "completada" : "cancelada")}>
                          {reserva.estado === "lista_espera" ? "En espera" : reserva.estado}
                        </span>
                      </td>
                      <td>{puestoCola(reserva)}</td>
                      <td>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                          {reserva.estado === "confirmada" && !reserva.tieneSolicitudPendiente && (
                            <button type="button" className="btn btn-primario" style={{ minHeight: "34px", padding: "0 12px", fontSize: "0.85rem" }} onClick={() => navigate("/solicitar/" + reserva.equipoId, { state: { reserva } })}>
                              Solicitar préstamo
                            </button>
                          )}
                          {reserva.estado === "confirmada" && reserva.tieneSolicitudPendiente && (
                            <Link to="/mis-solicitudes" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-primario)" }}>
                              Solicitud enviada
                            </Link>
                          )}
                          {reserva.estado === "completada" && (
                            <Link to="/mis-solicitudes" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-exito)" }}>
                              Préstamo aprobado
                            </Link>
                          )}
                          {["confirmada", "lista_espera"].includes(reserva.estado) && (
                            <button type="button" className="mis-cancelar" onClick={() => setReservaSeleccionada(reserva)}>
                              Cancelar reserva
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {reservaSeleccionada && (
          <ModalCancelacion
            reserva={reservaSeleccionada}
            cerrar={() => setReservaSeleccionada(null)}
            confirmar={async () => {
              try {
                await acciones.cancelarReserva(reservaSeleccionada.id);
              } catch (err) {
                acciones.notificar(err.message, 'error');
              }
              setReservaSeleccionada(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
