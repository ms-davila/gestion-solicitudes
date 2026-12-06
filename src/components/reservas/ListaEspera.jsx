import { useMemo, useState } from "react";
import { useAlmacen } from "../../context/AlmacenContext";
import { Badge, EstadoVacio } from "../../shared/ui";
import "../../styles/reservas/ListaEspera.css";

export default function ListaEspera({ modo = "espera" }) {
  const { solicitudes, equipos, usuarios, unidades, acciones } = useAlmacen();
  const [filtroEstado, setFiltroEstado] = useState("todas");

  const registros = useMemo(() => {
    const base =
      modo === "reservas"
        ? solicitudes.filter((s) => s.esReservaTabla)
        : solicitudes.filter((s) => s.estado === "lista_espera");

    return base
      .filter((s) => modo !== "reservas" || filtroEstado === "todas" || s.estado === filtroEstado)
      .map((s) => {
        const eq = equipos.find((e) => String(e.id) === String(s.equipoId));
        const est = usuarios.find((u) => String(u.id) === String(s.estudianteId));
        const libres = unidades.filter((u) => String(u.equipoId) === String(s.equipoId) && u.estado === "disponible");
        return {
          ...s,
          equipoNombre: eq?.nombre || s.equipoId,
          estudianteNombre: est?.nombre || s.estudiante || s.estudianteId || "Estudiante",
          tieneDeuda: Number(est?.deuda || 0) > 0,
          unidadLibre: libres[0]?.codigo || null,
        };
      });
  }, [modo, filtroEstado, solicitudes, equipos, usuarios, unidades]);

  const esModoReservas = modo === "reservas";

  return (
    <div className="espera-page">
      <div className="espera-main">
        <div className="espera-encabezado" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1>{esModoReservas ? "Reservas registradas" : "Lista de espera"}</h1>
            <p>
              {esModoReservas
                ? registros.length + " reservas en esta vista"
                : registros.length + " estudiantes en cola esperando disponibilidad"}
            </p>
          </div>

          {esModoReservas && (
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              style={{ height: "40px", padding: "0 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)" }}
            >
              <option value="todas">Estado: todas</option>
              <option value="confirmada">Confirmadas</option>
              <option value="lista_espera">En lista de espera</option>
              <option value="completada">Completadas</option>
              <option value="cancelada">Canceladas</option>
            </select>
          )}
        </div>

        {registros.length === 0 ? (
          <EstadoVacio
            titulo={esModoReservas ? "No hay reservas con este filtro" : "No hay reservas en lista de espera"}
            descripcion="Cuando un estudiante registre una reserva aparecerá aquí."
          />
        ) : (
          <section className="espera-tarjeta">
            <div className="espera-tabla-contenedor">
              <table className="espera-tabla">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Equipo</th>
                    <th>Estudiante</th>
                    <th>Fechas</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {registros.map((r, idx) => (
                    <tr key={r.id}>
                      <td><span className="espera-posicion">{idx + 1}</span></td>
                      <td>{r.equipoNombre}</td>
                      <td>{r.estudianteNombre}</td>
                      <td className="codigo-mono">{r.fechaInicio} → {r.fechaFin}</td>
                      <td>
                        {esModoReservas ? (
                          <Badge variante={r.estado === "confirmada" ? "disponible" : r.estado === "lista_espera" ? "pendiente" : r.estado === "completada" ? "info" : "rechazada"}>
                            {r.estado === "lista_espera" ? "En espera" : r.estado}
                          </Badge>
                        ) : (
                          <span className="espera-estado">{r.tieneDeuda ? "Con deuda" : r.unidadLibre ? "Unidad libre" : "En pausa"}</span>
                        )}
                      </td>
                      <td>
                        {r.estado === "lista_espera" && r.unidadLibre && !r.tieneDeuda ? (
                          <button
                            type="button"
                            className="btn btn-primario"
                            style={{ minHeight: "40px", padding: "0 12px" }}
                            onClick={async () => {
                              try {
                                await acciones.asignarDesdeListaEspera(r, r.unidadLibre, "Asignado desde lista de espera");
                              } catch (err) {
                                acciones.notificar(err.message, "error");
                              }
                            }}
                          >
                            Asignar ({r.unidadLibre})
                          </button>
                        ) : esModoReservas && ["confirmada", "lista_espera"].includes(r.estado) ? (
                          <button
                            type="button"
                            className="btn btn-secundario"
                            style={{ minHeight: "34px", padding: "0 12px", color: "var(--color-vencido)", borderColor: "var(--color-vencido)" }}
                            onClick={async () => {
                              try {
                                await acciones.cancelarReserva(r.id);
                              } catch (err) {
                                acciones.notificar(err.message, "error");
                              }
                            }}
                          >
                            Cancelar
                          </button>
                        ) : (
                          <span style={{ color: "var(--color-texto-secundario)", fontSize: "0.85rem" }}>
                            {r.tieneDeuda ? "Bloqueado por deuda" : r.estado === "cancelada" ? "Cancelada" : r.estado === "completada" ? "Préstamo asociado" : "Sin unidades libres"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
