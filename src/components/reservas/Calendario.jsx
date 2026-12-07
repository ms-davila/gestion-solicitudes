import { useState, useMemo, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { reservasService } from "../../services/reservasService";
import ModalReserva from "./ModalReserva.jsx";
import "../../styles/reservas/Calendario.css";

const diasSemana = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function fechaTexto(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return anio + "-" + mes + "-" + dia;
}

export default function Calendario() {
  const { equipos, unidades, solicitudes, usuarioActual, acciones } = useAlmacen();
  const { equipoId: paramId } = useParams();
  const navigate = useNavigate();

  const [equipoId, setEquipoId] = useState(() => (paramId && equipos.some((e) => e.id === paramId) ? paramId : equipos[0]?.id || "EQ-001"));
  const [fechaActual, setFechaActual] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  });
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [ocupacionServidor, setOcupacionServidor] = useState(null);

  useEffect(() => {
    if (paramId && equipos.some((e) => e.id === paramId)) {
      setEquipoId(paramId);
    } else if (!equipos.some((e) => e.id === equipoId) && equipos[0]?.id) {
      setEquipoId(equipos[0].id);
    }
  }, [paramId, equipos, equipoId]);

  const equipoSeleccionado = equipos.find((e) => e.id === equipoId) || equipos[0];
  const totalUnidades = useMemo(() => {
    const prestadasConSolicitud = new Set(
      solicitudes
        .filter((s) => !s.esReservaTabla && s.estado === "entregada" && s.unidadCodigo)
        .map((s) => s.unidadCodigo)
    );
    return unidades.filter(
      (u) =>
        u.equipoId === equipoSeleccionado?.id &&
        u.estado !== "baja" &&
        u.estado !== "mantenimiento" &&
        (u.estado !== "prestada" || prestadasConSolicitud.has(u.codigo))
    ).length;
  }, [unidades, solicitudes, equipoSeleccionado]);

  const mes = fechaActual.getMonth();
  const anio = fechaActual.getFullYear();
  const totalDias = new Date(anio, mes + 1, 0).getDate();
  const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7;
  const casillas = [...Array(primerDia).fill(null), ...Array.from({ length: totalDias }, (_, i) => i + 1)];
  const nombreMes = fechaActual.toLocaleDateString("es-PE", { month: "long", year: "numeric" });

  // Ocupacion REAL desde el servidor: la lista local de solicitudes solo trae las del propio estudiante.
  // Se piden el mes visible y el siguiente para cubrir rangos que cruzan de mes (maximo 62 dias).
  useEffect(() => {
    if (!equipoSeleccionado?.id) return undefined;
    let activo = true;
    const desde = fechaTexto(new Date(anio, mes, 1));
    const hasta = fechaTexto(new Date(anio, mes + 2, 0));
    reservasService
      .ocupacion(equipoSeleccionado.id, desde, hasta)
      .then((dias) => {
        if (activo) setOcupacionServidor({ equipoId: equipoSeleccionado.id, dias });
      })
      .catch(() => {
        if (activo) setOcupacionServidor(null); // sin respuesta: se usa el calculo local
      });
    return () => {
      activo = false;
    };
  }, [equipoSeleccionado?.id, anio, mes, solicitudes]);

  function obtenerOcupacion(fechaIso) {
    const delServidor =
      ocupacionServidor?.equipoId === equipoSeleccionado?.id ? ocupacionServidor.dias?.[fechaIso] : undefined;
    if (delServidor) {
      return {
        prestadas: Number(delServidor.prestadas || 0),
        reservadas: Number(delServidor.reservadas || 0),
      };
    }
    const delEquipo = solicitudes.filter((s) => s.equipoId === equipoSeleccionado?.id);
    const prestadas = delEquipo.filter(
      (s) => !s.esReservaTabla && (s.estado === "entregada" || s.estado === "aprobada") && fechaIso >= s.fechaInicio && fechaIso <= s.fechaFin
    ).length;
    const reservadas = delEquipo.filter(
      (s) => s.esReservaTabla && s.estado === "confirmada" && fechaIso >= s.fechaInicio && fechaIso <= s.fechaFin
    ).length;
    return { prestadas, reservadas };
  }

  function calcularDisponibilidad(fechaIso) {
    const delServidor =
      ocupacionServidor?.equipoId === equipoSeleccionado?.id ? ocupacionServidor.dias?.[fechaIso] : undefined;
    if (delServidor) return delServidor.libres;
    const { prestadas, reservadas } = obtenerOcupacion(fechaIso);
    return Math.max(0, totalUnidades - prestadas - reservadas);
  }

  function disponibilidadRango(inicio, fin) {
    let minimo = totalUnidades;
    const fecha = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
    while (fecha <= fin) {
      minimo = Math.min(minimo, calcularDisponibilidad(fechaTexto(fecha)));
      fecha.setDate(fecha.getDate() + 1);
    }
    return minimo;
  }

  function seleccionarDia(dia) {
    if (dia === null) return;
    const fecha = new Date(anio, mes, dia);
    if (fechaTexto(fecha) < fechaTexto(new Date())) {
      setMensaje({ tipo: "error", texto: "No puedes seleccionar fechas anteriores a hoy." });
      return;
    }
    setMensaje(null);
    if (!fechaInicio || fechaFin || fecha < fechaInicio) {
      setFechaInicio(fecha);
      setFechaFin(null);
    } else {
      setFechaFin(fecha);
    }
  }

  function estaSeleccionado(dia) {
    if (!dia || !fechaInicio) return false;
    const fecha = new Date(anio, mes, dia);
    if (!fechaFin) return fecha.getTime() === fechaInicio.getTime();
    return fecha >= fechaInicio && fecha <= fechaFin;
  }

  async function confirmarReserva() {
    if (!fechaInicio || !fechaFin || !equipoSeleccionado) return;
    if (!usuarioActual || usuarioActual.rol !== "estudiante") {
      setMensaje({ tipo: "error", texto: "Debes iniciar sesión como estudiante para reservar." });
      setModalAbierto(false);
      return;
    }

    const inicio = fechaTexto(fechaInicio);
    const fin = fechaTexto(fechaFin);

    const solapamiento = solicitudes.find(
      (s) =>
        String(s.estudianteId) === String(usuarioActual.id) &&
        s.equipoId === equipoSeleccionado.id &&
        ["confirmada", "lista_espera", "enviada", "aprobada"].includes(s.estado) &&
        inicio <= s.fechaFin &&
        fin >= s.fechaInicio
    );

    if (solapamiento) {
      setMensaje({ tipo: "error", texto: "Ya tienes una reserva o solicitud de este equipo del " + solapamiento.fechaInicio + " al " + solapamiento.fechaFin + "." });
      setModalAbierto(false);
      return;
    }

    const disponible = disponibilidadRango(fechaInicio, fechaFin) > 0;
    try {
      await acciones.crearSolicitudOReserva({
        tipo: "reserva",
        estado: disponible ? "confirmada" : "lista_espera",
        estudianteId: usuarioActual.id,
        equipoId: equipoSeleccionado.id,
        fechaInicio: inicio,
        fechaFin: fin,
        curso: "Reserva anticipada",
        motivo: "Reserva desde el calendario de ocupación",
      });
      setModalAbierto(false);
      setFechaInicio(null);
      setFechaFin(null);
      setMensaje({
        tipo: "ok",
        texto: disponible ? "Reserva confirmada del " + inicio + " al " + fin + ". La verás en «Mis reservas»." : "Sin unidades libres: tu reserva quedó registrada en lista de espera.",
      });
    } catch (err) {
      setModalAbierto(false);
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  const totalDiasSeleccionados =
    fechaInicio && fechaFin
      ? Math.round((Date.UTC(fechaFin.getFullYear(), fechaFin.getMonth(), fechaFin.getDate()) - Date.UTC(fechaInicio.getFullYear(), fechaInicio.getMonth(), fechaInicio.getDate())) / 86400000) + 1
      : 0;

  return (
    <div className="cal-page">
      <div className="cal-main">
        <div className="cal-encabezado">
          <div>
            <h1>Calendario de ocupación</h1>
            <p>{equipoSeleccionado?.nombre} · {totalUnidades} unidades operativas</p>
          </div>
          <div className="cal-controles">
            <select value={equipoSeleccionado?.id || ""} onChange={(e) => { setEquipoId(e.target.value); setFechaInicio(null); setFechaFin(null); setMensaje(null); }}>
              {equipos.map((eq) => <option key={eq.id} value={eq.id}>{eq.nombre}</option>)}
            </select>
            <button type="button" onClick={() => setFechaActual(new Date(anio, mes - 1, 1))}>‹</button>
            <span className="cal-mes">{nombreMes}</span>
            <button type="button" onClick={() => setFechaActual(new Date(anio, mes + 1, 1))}>›</button>
          </div>
        </div>

        <div className="cal-distribucion">
          <section className="cal-tarjeta">
            <div className="cal-dias-semana">{diasSemana.map((d) => <div key={d}>{d}</div>)}</div>
            <div className="cal-cuadricula">
              {casillas.map((dia, indice) => {
                const fecha = dia !== null ? fechaTexto(new Date(anio, mes, dia)) : null;
                const ocupacion = fecha ? obtenerOcupacion(fecha) : null;
                const disponibles = fecha ? calcularDisponibilidad(fecha) : 0;
                const esPasado = fecha !== null && fecha < fechaTexto(new Date());

                return (
                  <button
                    key={indice}
                    type="button"
                    disabled={dia === null || esPasado}
                    onClick={() => seleccionarDia(dia)}
                    className={"cal-dia " + (dia === null ? "cal-vacio " : "") + (estaSeleccionado(dia) ? "cal-seleccionado" : "")}
                  >
                    {dia !== null && (
                      <>
                        <span className="cal-numero">{dia}</span>
                        <div className="cal-estados">
                          <span className={"cal-disponibilidad " + (disponibles === 0 ? "cal-sin-cupo" : "")}>
                            {disponibles === 0 ? "Sin cupo" : disponibles + " libres"}
                          </span>
                          {ocupacion.reservadas > 0 && <span className="cal-reservadas">{ocupacion.reservadas} reservadas</span>}
                          {ocupacion.prestadas > 0 && <span className="cal-prestadas">{ocupacion.prestadas} prestadas</span>}
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="cal-panel">
            <h3>RANGO SELECCIONADO</h3>
            {fechaInicio ? (
              <>
                <p className="cal-fechas">{fechaInicio.toLocaleDateString("es-PE")}{fechaFin && " → " + fechaFin.toLocaleDateString("es-PE")}</p>
                {fechaFin ? (
                  <>
                    <p>{totalDiasSeleccionados} días seleccionados</p>
                    <p className="cal-rango-disponible">{disponibilidadRango(fechaInicio, fechaFin)} unidades libres en el rango</p>
                  </>
                ) : (
                  <p>Selecciona la fecha de finalización.</p>
                )}
              </>
            ) : (
              <p>Selecciona un rango de fechas en el calendario.</p>
            )}

            <button type="button" className="cal-boton-reservar" disabled={!fechaInicio || !fechaFin} onClick={() => setModalAbierto(true)}>
              Reservar este rango
            </button>
            <button
              type="button"
              className="btn btn-secundario"
              style={{ width: "100%", marginTop: "8px" }}
              onClick={() => navigate("/solicitar/" + equipoSeleccionado?.id)}
            >
              Solicitar préstamo directo
            </button>
            {!usuarioActual && <p style={{ marginTop: "8px" }}><Link to="/login">Inicia sesión</Link> para reservar.</p>}
          </aside>
        </div>

        {mensaje && (
          <p className="cal-mensaje" style={mensaje.tipo === "error" ? { backgroundColor: "var(--color-vencido-suave)", borderColor: "var(--color-vencido)", color: "var(--color-vencido)" } : undefined}>
            {mensaje.texto}
          </p>
        )}

        {modalAbierto && equipoSeleccionado && (
          <ModalReserva
            equipo={{ nombre: equipoSeleccionado.nombre }}
            estudiante={usuarioActual?.nombre || ""}
            fechaInicio={fechaInicio}
            fechaFin={fechaFin}
            cerrar={() => setModalAbierto(false)}
            confirmar={confirmarReserva}
          />
        )}
      </div>
    </div>
  );
}
