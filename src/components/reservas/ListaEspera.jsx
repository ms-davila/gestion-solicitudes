import { useMemo } from "react";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
import "../../styles/reservas/ListaEspera.css";

export default function ListaEspera() {
  const { solicitudes, equipos, usuarios, unidades, acciones } = useAlmacen();

  const enEspera = useMemo(() => {
    return solicitudes
      .filter((s) => s.estado === "lista_espera")
      .map((s) => {
        const eq = equipos.find((e) => e.id === s.equipoId);
        const est = usuarios.find((u) => u.id === s.estudianteId);
        const libres = unidades.filter((u) => u.equipoId === s.equipoId && u.estado === "disponible");
        return {
          ...s,
          equipoNombre: eq?.nombre || s.equipoId,
          estudianteNombre: est?.nombre || s.estudianteId,
          tieneDeuda: Number(est?.deuda || 0) > 0,
          unidadLibre: libres[0]?.codigo || null,
        };
      });
  }, [solicitudes, equipos, usuarios, unidades]);

  return (
    <div className="espera-page">
      <div className="espera-main">
        <div className="espera-encabezado">
          <div>
            <h1>Lista de espera y reservas</h1>
            <p>{enEspera.length} estudiantes en cola esperando disponibilidad</p>
          </div>
        </div>

        {enEspera.length === 0 ? (
          <EstadoVacio titulo="No hay reservas en lista de espera" descripcion="Cuando un estudiante reserve un equipo sin unidades disponibles aparecerá aquí." />
        ) : (
          <section className="espera-tarjeta">
            <div className="espera-tabla-contenedor">
              <table className="espera-tabla">
                <thead>
                  <tr><th>#</th><th>Equipo</th><th>Estudiante</th><th>Fechas</th><th>Estado</th><th>Acción</th></tr>
                </thead>
                <tbody>
                  {enEspera.map((r, idx) => (
                    <tr key={r.id}>
                      <td><span className="espera-posicion">{idx + 1}</span></td>
                      <td>{r.equipoNombre}</td>
                      <td>{r.estudianteNombre}</td>
                      <td className="codigo-mono">{r.fechaInicio} → {r.fechaFin}</td>
                      <td><span className="espera-estado">{r.tieneDeuda ? "Con deuda" : r.unidadLibre ? "Unidad libre" : "En pausa"}</span></td>
                      <td>
                        {r.unidadLibre && !r.tieneDeuda ? (
                          <button type="button" className="btn btn-primario" style={{ minHeight: "34px", padding: "0 12px" }} onClick={async () => { try { await acciones.aprobarSolicitud(r.id, r.unidadLibre, "Asignado desde lista de espera"); } catch (err) { acciones.notificar(err.message, 'error'); } }}>
                            Asignar ({r.unidadLibre})
                          </button>
                        ) : (
                          <span style={{ color: "var(--color-texto-secundario)", fontSize: "0.85rem" }}>
                            {r.tieneDeuda ? "Bloqueado por deuda" : "Sin unidades libres"}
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
