import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useUsuario } from "../cuenta y registro/context/UsuarioContext.jsx";
import HeaderEstudiante from "../compartidos/HeaderEstudiante.jsx";
import ModalReserva from "./ModalReserva.jsx";
import "../../styles/reservas/Calendario.css";

import { api, cargarCatalogo } from '../../api.js';

const diasSemana = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];


function fechaTexto(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function Calendario() {
  const { usuarioSesion } = useUsuario();

  const correoEstudiante = usuarioSesion?.correo || "";
  const nombreEstudiante = usuarioSesion
    ? `${usuarioSesion.nombres} ${usuarioSesion.apellidos}`.trim()
    : "";

  const [fechaActual, setFechaActual] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  });

  const [equipoId, setEquipoId] = useState("");
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [equipos, setEquipos] = useState([]);
  const [ocupacion, setOcupacion] = useState(null);
  const [version, setVersion] = useState(0);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const peticion = new AbortController();
    cargarCatalogo(peticion.signal).then((datos) => {
      setEquipos(datos);
      setEquipoId(datos[0]?.id || '');
    }).catch((e) => { if (!peticion.signal.aborted) setMensaje(e.message); });
    return () => peticion.abort();
  }, []);

  const equipoSeleccionado = equipos.find((equipo) => equipo.id === equipoId);
  const mes = fechaActual.getMonth();
  const anio = fechaActual.getFullYear();
  const totalDias = new Date(anio, mes + 1, 0).getDate();
  useEffect(() => {
    if (!equipoId) return;
    const peticion = new AbortController();
    const query = new URLSearchParams({
      equipoId, inicio: fechaTexto(new Date(anio, mes, 1)), fin: fechaTexto(new Date(anio, mes, totalDias)),
    });
    api('/reservas/ocupacion?' + query, { signal: peticion.signal })
      .then(setOcupacion)
      .catch((e) => { if (!peticion.signal.aborted) setMensaje(e.message); });
    return () => peticion.abort();
  }, [anio, mes, totalDias, equipoId, version]);

  const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7;

  const casillas = [
    ...Array(primerDia).fill(null),
    ...Array.from({ length: totalDias }, (_, i) => i + 1),
  ];

  const nombreMes = fechaActual.toLocaleDateString("es-PE", {
    month: "long",
    year: "numeric",
  });

  function cambiarMes(cantidad) {
    setOcupacion(null);
    setFechaActual(new Date(anio, mes + cantidad, 1));
    setFechaInicio(null);
    setFechaFin(null);
    setMensaje("");
  }

  function seleccionarDia(dia) {
    if (dia === null || !equipoId || !ocupacion) return;

    const fecha = new Date(anio, mes, dia);
    const hoy = fechaTexto(new Date());

    if (fechaTexto(fecha) < hoy) {
      setMensaje("No puedes seleccionar fechas anteriores a hoy.");
      return;
    }

    setMensaje("");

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

    if (!fechaFin) {
      return fecha.getTime() === fechaInicio.getTime();
    }

    return fecha >= fechaInicio && fecha <= fechaFin;
  }

  const totalDiasSeleccionados =
    fechaInicio && fechaFin
      ? Math.round(
          (
            Date.UTC(
              fechaFin.getFullYear(),
              fechaFin.getMonth(),
              fechaFin.getDate()
            ) -
            Date.UTC(
              fechaInicio.getFullYear(),
              fechaInicio.getMonth(),
              fechaInicio.getDate()
            )
          ) / 86400000
        ) + 1
      : 0;

  function formatearFecha(fecha) {
    return fecha.toLocaleDateString("es-PE");
  }

  function obtenerOcupacion(fecha) {
    return ocupacion?.[fecha] || { reservadas: 0, prestadas: 0, libres: 0 };
  }

  function calcularDisponibilidad(fecha) {
    return obtenerOcupacion(fecha).libres;
  }

  function disponibilidadRango(inicio, fin) {
    let minimo = Infinity;
    for (const fecha = new Date(inicio); fecha <= fin; fecha.setDate(fecha.getDate() + 1)) {
      minimo = Math.min(minimo, calcularDisponibilidad(fechaTexto(fecha)));
    }
    return minimo;
  }

  async function confirmarReserva() {
    if (!equipoId || !fechaInicio || !fechaFin || guardando) return;
    setGuardando(true);
    try {
      const reserva = await api('/reservas', {
        method: 'POST',
        body: { equipoId, inicio: fechaTexto(fechaInicio), fin: fechaTexto(fechaFin) },
      });
      setOcupacion(null);
      setVersion((valor) => valor + 1);
      setModalAbierto(false);
      setFechaInicio(null);
      setFechaFin(null);
      setMensaje(reserva.estado === 'Confirmada' ? 'Reserva confirmada.' : 'Reserva registrada en lista de espera.');
    } catch (error) {
      setModalAbierto(false);
      setMensaje(error.message);
    } finally {
      setGuardando(false);
    }
  }
  return (
    <div className="cal-page">
      <HeaderEstudiante />

      <main className="cal-main">
        <div className="cal-encabezado">
          <div>
            <h1>Calendario de ocupación</h1>
            <p>
              {equipoSeleccionado?.nombre} ·{" "}
              {equipoSeleccionado?.existente} unidades
            </p>
          </div>

          <div className="cal-controles">
            <select
              aria-label="Seleccionar equipo"
              value={equipoId}
              onChange={(e) => {
                setOcupacion(null);
                setEquipoId(e.target.value);
                setFechaInicio(null);
                setFechaFin(null);
                setMensaje("");
              }}
            >
              {equipos.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => cambiarMes(-1)}
              aria-label="Mes anterior"
            >
              ‹
            </button>

            <span className="cal-mes">{nombreMes}</span>

            <button
              type="button"
              onClick={() => cambiarMes(1)}
              aria-label="Mes siguiente"
            >
              ›
            </button>
          </div>
        </div>

        <div className="cal-distribucion">
          <section className="cal-tarjeta">
            <div className="cal-dias-semana">
              {diasSemana.map((dia) => (
                <div key={dia}>{dia}</div>
              ))}
            </div>

            <div className="cal-cuadricula">
              {casillas.map((dia, indice) => {
                const fecha =
                  dia !== null
                    ? fechaTexto(new Date(anio, mes, dia))
                    : null;

                const ocupacion = fecha
                  ? obtenerOcupacion(fecha)
                  : null;

                const disponibles = fecha
                  ? calcularDisponibilidad(fecha)
                  : 0;

                const esPasado =
                  fecha !== null && fecha < fechaTexto(new Date());

                return (
                  <button
                    key={indice}
                    type="button"
                    disabled={dia === null || esPasado}
                    onClick={() => seleccionarDia(dia)}
                    className={`cal-dia ${
                      dia === null ? "cal-vacio" : ""
                    } ${
                      estaSeleccionado(dia) ? "cal-seleccionado" : ""
                    }`}
                  >
                    {dia !== null && (
                      <>
                        <span className="cal-numero">{dia}</span>

                        <div className="cal-estados">
                          <span
                            className={`cal-disponibilidad ${
                              disponibles === 0 ? "cal-sin-cupo" : ""
                            }`}
                          >
                            {disponibles === 0
                              ? "Sin cupo"
                              : `${disponibles} libres`}
                          </span>

                          {ocupacion.reservadas > 0 && (
                            <span className="cal-reservadas">
                              {ocupacion.reservadas} reservadas
                            </span>
                          )}

                          {ocupacion.prestadas > 0 && (
                            <span className="cal-prestadas">
                              {ocupacion.prestadas} prestadas
                            </span>
                          )}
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
                <p className="cal-fechas">
                  {formatearFecha(fechaInicio)}
                  {fechaFin && ` → ${formatearFecha(fechaFin)}`}
                </p>

                {fechaFin ? (
                  <>
                    <p>{totalDiasSeleccionados} días seleccionados</p>
                    <p className="cal-rango-disponible">
                      {disponibilidadRango(fechaInicio, fechaFin)}{" "}
                      unidades libres durante todo el rango
                    </p>
                  </>
                ) : (
                  <p>Selecciona la fecha de finalización.</p>
                )}
              </>
            ) : (
              <p>Selecciona un rango de fechas en el calendario.</p>
            )}

            <button
              type="button"
              className="cal-boton-reservar"
              disabled={!fechaInicio || !fechaFin}
              onClick={() => setModalAbierto(true)}
            >
              Reservar este rango
            </button>

            {!correoEstudiante && (
              <p>
                <Link to="/login">Inicia sesión</Link> para reservar.
              </p>
            )}
          </aside>
        </div>

        {mensaje && <p className="cal-mensaje">{mensaje}</p>}

        {modalAbierto && (
          <ModalReserva
            equipo={equipoSeleccionado}
            estudiante={nombreEstudiante}
            fechaInicio={fechaInicio}
            fechaFin={fechaFin}
            cerrar={() => setModalAbierto(false)}
            confirmar={confirmarReserva}
          />
        )}
      </main>

      <footer className="cal-footer">
        <span>Almacén de Equipos · Facultad de Ingeniería</span>
        <span>almacen.equipos@aloe.ulima.edu.pe · Anexo 3120</span>
      </footer>
    </div>
  );
}

export default Calendario;
