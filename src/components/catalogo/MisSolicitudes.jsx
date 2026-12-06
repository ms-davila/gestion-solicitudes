import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import "../../styles/catalogo/missolicitudes.css";
import useIdentidad from "../useIdentidad.js";
import HeaderEstudiante from "../compartidos/HeaderEstudiante.jsx";

import { api } from "../../api.js";

function adaptarSolicitud(sol, nombreEquipo) {
  return {
    ...sol,
    nombreEquipo,
    fechas: `${ymdToDmy(sol.fechaInicio)} → ${ymdToDmy(sol.fechaFin)}`,
    unidadAsignada: sol.unidadCodigo || 'Pendiente de asignar',
    accion: ['enviada', 'lista_espera'].includes(sol.estado) ? 'retirar solicitud'
      : sol.codigoPrestamo ? 'ver constancia' : sol.estado === 'rechazada' ? 'ver motivo' : 'ver detalle',
  };
}
function dmyToYmd(dmy) {
  if (!dmy) return "";
  dmy = dmy.trim();
  if (dmy.includes("-")) return dmy;
  const partes = dmy.split("/");
  if (partes.length !== 3) return dmy;
  const [d, m, y] = partes;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

function ymdToDmy(ymd) {
  if (!ymd) return "";
  ymd = ymd.trim();
  if (ymd.includes("/")) return ymd;
  const partes = ymd.split("-");
  if (partes.length !== 3) return ymd;
  const [y, m, d] = partes;
  return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
}

function procesarRangoFechas(fechas) {
  if (typeof fechas === "object" && fechas !== null) {
    return {
      inicio: fechas.inicio || "",
      fin: fechas.fin || fechas.inicio || ""
    };
  }
  const textoLimpio = String(fechas).replace(/<[^>]+>/g, " ");
  const partes = textoLimpio.split(/[→–—\s-]+/).map((s) => s.trim()).filter(Boolean);
  return {
    inicio: partes[0] || "",
    fin: partes[1] || partes[0] || ""
  };
}

function normalizarEstado(estado) {
  const raw = (estado || "").toLowerCase().trim();
  if (raw.includes("enviad")) return { clave: "enviada", label: "Enviada" };
  if (raw.includes("aprobad")) return { clave: "aprobada", label: "Aprobada" };
  if (raw.includes("entregad")) return { clave: "entregada", label: "Entregada" };
  if (raw.includes("devuelt")) return { clave: "devuelta", label: "Devuelta" };
  if (raw.includes("rechazad")) return { clave: "rechazada", label: "Rechazada" };
  return { clave: raw, label: estado || "" };
}

function normalizarAccion(accion) {
  const raw = (accion || "").toLowerCase().trim();
  if (raw.includes("retirar")) {
    return { esRetirar: true, texto: "Retirar solicitud", clase: "danger" };
  }
  if (raw.includes("constancia")) {
    return { esRetirar: false, texto: "Ver constancia", clase: "primary" };
  }
  if (raw.includes("motivo")) {
    return { esRetirar: false, texto: "Ver motivo", clase: "primary" };
  }
  return { esRetirar: false, texto: "Ver detalle", clase: "primary" };
}

function MisSolicitudes() {
  const { rol, nombreCorto, paginaCuenta } = useIdentidad();
  const [solicitudes, setSolicitudes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const peticion = new AbortController();
    const opciones = { signal: peticion.signal };
    Promise.all([api('/solicitudes', opciones), api('/equipos', opciones)])
      .then(([filas, equipos]) => {
        const nombres = new Map(equipos.map((e) => [e.id, e.nombre]));
        setSolicitudes(filas.map((s) => adaptarSolicitud(s, nombres.get(s.equipoId) || s.equipoId)));
      })
      .catch((e) => { if (!peticion.signal.aborted) setError(e.message); });
    return () => peticion.abort();
  }, []);
  // Requisito 2: Filtros interactivos por select "estado" y rango de fechas
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [busqueda, setBusqueda] = useState("");

  // Requisito 3: Conteo del titular
  // "X pendientes (cantidad enviadas) · Y aprobadas (cantidad aprobadas) · Z en el historial (cantidad devueltos)"
  const pendientes = useMemo(() => {
    return solicitudes.filter((s) => (s.estado || "").toLowerCase().includes("enviad")).length;
  }, [solicitudes]);

  const aprobadas = useMemo(() => {
    return solicitudes.filter((s) => (s.estado || "").toLowerCase().includes("aprobad")).length;
  }, [solicitudes]);

  const historial = useMemo(() => {
    return solicitudes.filter((s) => (s.estado || "").toLowerCase().includes("devuelt")).length;
  }, [solicitudes]);

  // Texto simulado en el date range picker
  const textoRangoFechas = useMemo(() => {
    const inicioStr = fechaInicio ? ymdToDmy(fechaInicio) : "";
    const finStr = fechaFin ? ymdToDmy(fechaFin) : "";

    if (inicioStr && finStr) {
      return `${inicioStr}  –  ${finStr}`;
    }
    if (inicioStr) {
      return `${inicioStr}  –  DD/MM/AAAA`;
    }
    if (finStr) {
      return `DD/MM/AAAA  –  ${finStr}`;
    }
    return "XX/YY/ZZZZ  –  AA/BB/CCCC";
  }, [fechaInicio, fechaFin]);

  // Requisito 2: Filtrar filas de la tabla
  const solicitudesFiltradas = useMemo(() => {
    return solicitudes.filter((sol) => {
      // 1. Condición de estado
      const { clave: estadoClave } = normalizarEstado(sol.estado);
      if (filtroEstado !== "todos" && filtroEstado !== "") {
        const estadoNorm = filtroEstado.toLowerCase().trim();
        if (
          estadoClave !== estadoNorm &&
          estadoClave.replace(/a$/, "o") !== estadoNorm.replace(/a$/, "o")
        ) {
          return false;
        }
      }

      // 2. Condición de rango de fechas
      const { inicio: fInicio, fin: fFin } = procesarRangoFechas(sol.fechas);
      const ymdInicio = dmyToYmd(fInicio);
      const ymdFin = dmyToYmd(fFin);

      if (fechaInicio && fechaFin) {
        if (!(ymdInicio >= fechaInicio && ymdFin <= fechaFin)) {
          return false;
        }
      } else if (fechaInicio) {
        if (!(ymdInicio >= fechaInicio)) {
          return false;
        }
      } else if (fechaFin) {
        if (!(ymdFin <= fechaFin)) {
          return false;
        }
      }

      // 3. Condición de búsqueda en header
      if (busqueda.trim() !== "") {
        const q = busqueda.toLowerCase().trim();
        const coincideEquipo = (sol.nombreEquipo || "").toLowerCase().includes(q);
        const coincideCurso = (sol.curso || "").toLowerCase().includes(q);
        const coincideUnidad = (sol.unidadAsignada || "").toLowerCase().includes(q);
        if (!coincideEquipo && !coincideCurso && !coincideUnidad) {
          return false;
        }
      }

      return true;
    });
  }, [solicitudes, filtroEstado, fechaInicio, fechaFin, busqueda]);

  // Requisito 1: Manejo de acciones
  const handleAccion = async (sol, e) => {
    e.preventDefault();
    if (!normalizarAccion(sol.accion).esRetirar) {
      alert([sol.codigoPrestamo, sol.nombreEquipo, sol.fechas, sol.unidadCodigo,
        sol.motivoResolucion, ...(sol.accesoriosEntregados || [])].filter(Boolean).join('\n'));
      return;
    }
    if (!window.confirm('¿Deseas retirar esta solicitud?')) return;
    try {
      const actualizada = await api(`/solicitudes/${encodeURIComponent(sol.id)}/cancelar`, { method: 'PATCH' });
      setSolicitudes((filas) => filas.map((s) => s.id === sol.id ? adaptarSolicitud(actualizada, sol.nombreEquipo) : s));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };
  return (
    <div className="solicitudes-page">
      {error && <p role="alert">{error}</p>}
      {/* HEADER */}
      <HeaderEstudiante
        busqueda={busqueda}
        setBusqueda={setBusqueda}
      />

      {/* CUERPO PRINCIPAL */}
      <main className="solicitudes-main">
        {/* CABEZAL */}
        <section className="cabezal">
          {/* Requisito 3: Titular con contadores dinámicos */}
          <div className="titular">
            <h1>Mis Solicitudes</h1>
            <p>
              {pendientes} pendientes · {aprobadas} aprobadas · {historial} en el historial
            </p>
          </div>

          {/* Requisito 2: Filtros de Estado y Rango de Fechas */}
          <div className="filtros">
            <div className="select-custom">
              <select
                name="estado"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="todos">Todos</option>
                <option value="enviada">Enviada</option>
                <option value="aprobada">Aprobada</option>
                <option value="entregada">Entregada</option>
                <option value="devuelta">Devuelta</option>
                <option value="rechazada">Rechazada</option>
              </select>
            </div>

            <div className="date-range-picker">
              <input type="text" value={textoRangoFechas} readOnly />
              <input
                type="date"
                name="fecha_inicio"
                title="Fecha de inicio"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
              />
              <input
                type="date"
                name="fecha_fin"
                title="Fecha de fin"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
              />
            </div>
          </div>
        </section>

        {/* Requisito 1: Tabla de Solicitudes */}
        <section className="tabla">
          <table>
            <thead>
              <tr>
                <th>EQUIPO Y CURSO</th>
                <th>FECHAS</th>
                <th>UNIDAD ASIGNADA</th>
                <th>ESTADO</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesFiltradas.length === 0 ? (
                <tr className="fila-vacia">
                  <td colSpan={5}>No se encontraron solicitudes con los filtros aplicados.</td>
                </tr>
              ) : (
                solicitudesFiltradas.map((sol, idx) => {
                  const { inicio: fInicio, fin: fFin } = procesarRangoFechas(sol.fechas);
                  const { clave: estadoClave, label: estadoLabel } = normalizarEstado(sol.estado);
                  const { texto: accionTexto, clase: accionClase } = normalizarAccion(sol.accion);
                  const esCodigo = sol.unidadAsignada && sol.unidadAsignada.startsWith("INV-");

                  return (
                    <tr key={sol.id || idx}>
                      <td>
                        <div className="equipo-title">
                          {sol.nombreEquipo || "Equipo sin nombre"}
                        </div>
                        <div className="equipo-sub">{sol.curso || ""}</div>
                      </td>
                      <td className="col-fecha">
                        {fInicio} <span>→</span> {fFin}
                      </td>
                      <td className={esCodigo ? "col-codigo" : "text-muted"}>
                        {sol.unidadAsignada || "—"}
                      </td>
                      <td>
                        <span className={`badge badge-${estadoClave}`}>{estadoLabel}</span>
                      </td>
                      <td>
                        <a
                          href="#"
                          className={`btn-action ${accionClase}`}
                          onClick={(e) => handleAccion(sol, e)}
                        >
                          {accionTexto}
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      </main>

      {/* FOOTER */}
      <footer>
        <h2>Almacén de Equipos · Facultad de Ingeniería</h2>
        <section className="info_f">
          <a href="#">Reglamento de Prestamo</a>
          <p>almacen.equipos@ulima.edu.pe</p>
          <p>Anexo 3120</p>
        </section>
      </footer>
    </div>
  );
}

export default MisSolicitudes;