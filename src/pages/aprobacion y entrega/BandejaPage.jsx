import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { solicitudesService } from "../../services/solicitudesService";
import { EstadoVacio } from "../../shared/ui";
import ModalAprobarSolicitud from "./ModalAprobarSolicitud";
import ModalRechazarSolicitud from "./ModalRechazarSolicitud";
import "../../styles/aprobacion y entrega/base.css";
import "../../styles/aprobacion y entrega/layout.css";
import "../../styles/aprobacion y entrega/componentes.css";
import "../../styles/aprobacion y entrega/historia4.css";

export default function BandejaPage() {
  const { solicitudes, usuarios, equipos, unidades, acciones } = useAlmacen();
  const [pestana, setPestana] = useState("enviada");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [busqueda, setBusqueda] = useState("");
  const [modal, setModal] = useState(null);
  const [errorAccion, setErrorAccion] = useState("");

  useEffect(() => {
    document.title = "Bandeja de solicitudes · Almacén de Equipos";
  }, []);

  const enriquecidas = useMemo(() => {
    return solicitudes
      .filter((s) => !s.esReservaTabla)
      .map((s) => {
        const est = usuarios.find((u) => String(u.id) === String(s.estudianteId));
        const eq = equipos.find((e) => String(e.id) === String(s.equipoId));
        return {
          ...s,
          solicitante: est?.nombre || s.estudianteId,
          carrera: est ? est.carrera + " · " + est.ciclo + ".º" : "",
          deuda: Number(est?.deuda || 0),
          equipo: eq?.nombre || s.equipoId,
          categoria: eq?.categoria || "",
          fechas: String(s.fechaInicio || "").slice(0, 10) + " → " + String(s.fechaFin || "").slice(0, 10),
        };
      });
  }, [solicitudes, usuarios, equipos]);

  const enviadas = enriquecidas.filter((s) => s.estado === "enviada");
  const aprobadas = enriquecidas.filter((s) => s.estado === "aprobada");
  const rechazadas = enriquecidas.filter((s) => s.estado === "rechazada");

  const listaActiva = useMemo(() => {
    const base = pestana === "enviada" ? enviadas : pestana === "aprobada" ? aprobadas : rechazadas;
    return base.filter((s) => {
      if (filtroCategoria !== "todas" && s.categoria !== filtroCategoria) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        return s.solicitante.toLowerCase().includes(q) || s.equipo.toLowerCase().includes(q) || (s.curso || "").toLowerCase().includes(q);
      }
      return true;
    });
  }, [pestana, enviadas, aprobadas, rechazadas, filtroCategoria, busqueda]);

  const solicitudesConDeuda = enviadas.filter((s) => s.deuda > 0);
  const totalDeudas = solicitudesConDeuda.reduce((sum, s) => sum + s.deuda, 0);
  const categorias = [...new Set(equipos.map((e) => e.categoria))];

  const abrirAprobar = async (sol) => {
    setErrorAccion("");
    const solIni = String(sol.fechaInicio || "").slice(0, 10);
    const solFin = String(sol.fechaFin || "").slice(0, 10);
    let disponibles = [];
    try {
      const resp = await solicitudesService.obtenerUnidadesLibresEnRango(sol.equipoId, solIni, solFin);
      disponibles = Array.isArray(resp) ? resp : (resp?.unidades || resp?.libres || []);
    } catch {
      const ocupadasEnFechas = new Set(
        solicitudes
          .filter(
            (otra) =>
              !otra.esReservaTabla &&
              String(otra.id) !== String(sol.id) &&
              otra.unidadCodigo &&
              (otra.estado === "aprobada" || otra.estado === "entregada") &&
              solIni <= String(otra.fechaFin || "").slice(0, 10) &&
              solFin >= String(otra.fechaInicio || "").slice(0, 10)
          )
          .map((otra) => otra.unidadCodigo)
      );
      disponibles = unidades.filter(
        (u) => String(u.equipoId) === String(sol.equipoId) && u.estado === "disponible" && !ocupadasEnFechas.has(u.codigo)
      );
    }
    if (sol.deuda > 0 || disponibles.length === 0) {
      setModal({ tipo: "sin-unidades", solicitud: sol, sinUnidades: disponibles.length === 0 });
    } else {
      setModal({ tipo: "aprobar", solicitud: sol, disponibles });
    }
  };

  return (
    <>
      <div className="encabezado-pantalla">
        <div>
          <h1 className="titulo-pantalla">Bandeja de solicitudes</h1>
          <p className="texto-auxiliar">{enriquecidas.length} solicitudes · Almacén H-102</p>
        </div>
      </div>

      <div className="pestanas" role="tablist">
        {[["enviada", "Enviadas", enviadas.length], ["aprobada", "Aprobadas", aprobadas.length], ["rechazada", "Rechazadas", rechazadas.length]].map(([clave, texto, num]) => (
          <button
            key={clave}
            type="button"
            className={"pestanas__item " + (pestana === clave ? "is-active" : "")}
            style={{ background: "none", borderTop: "none", borderLeft: "none", borderRight: "none", cursor: "pointer" }}
            onClick={() => setPestana(clave)}
          >
            {texto} <span className="pestanas__contador">{num}</span>
          </button>
        ))}
      </div>

      {solicitudesConDeuda.length > 0 && (
        <div className="aviso aviso--danger" role="alert">
          <strong>Aviso de deuda pendiente.</strong> {solicitudesConDeuda.length} solicitantes tienen penalidades sin regularizar por S/ {totalDeudas.toFixed(2)}.
        </div>
      )}

      {errorAccion && <div className="aviso aviso--danger" role="alert">{errorAccion}</div>}

      <form className="filtros" onSubmit={(e) => e.preventDefault()}>
        <div className="campo">
          <label className="campo__etiqueta" htmlFor="filtro-categoria">Categoría</label>
          <select className="campo__input" id="filtro-categoria" value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
            <option value="todas">Todas</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="campo campo--ancho">
          <label className="campo__etiqueta" htmlFor="filtro-busqueda">Buscar</label>
          <input className="campo__input" type="search" id="filtro-busqueda" placeholder="Estudiante, curso o equipo" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
      </form>

      {listaActiva.length === 0 ? (
        <EstadoVacio titulo="Sin solicitudes en esta vista" descripcion="No hay registros que coincidan con los filtros actuales." />
      ) : (
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr><th>Solicitante</th><th>Equipo</th><th>Fechas</th><th>Motivo</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {listaActiva.map((s) => (
                <tr key={s.id} className={"tabla__fila" + (s.deuda ? " tabla__fila--deuda" : "")}>
                  <td>
                    <span className="tabla__principal">{s.solicitante}</span>
                    {s.deuda > 0 ? <span className="badge badge--deuda">Deuda S/ {s.deuda.toFixed(2)}</span> : <span className="texto-auxiliar">{s.carrera}</span>}
                  </td>
                  <td>{s.equipo}</td>
                  <td className="codigo">{s.fechas}</td>
                  <td>{s.motivo}</td>
                  <td><span className={"badge badge--" + s.estado}>{s.estado}</span></td>
                  <td className="tabla__acciones">
                    {s.estado === "enviada" && (
                      <>
                        <button type="button" className="btn btn--primary" onClick={() => abrirAprobar(s)}>Aprobar</button>
                        <button type="button" className="btn btn--destructive" onClick={() => setModal({ tipo: "rechazar", solicitud: s })}>Rechazar</button>
                      </>
                    )}
                    {s.estado === "aprobada" && <Link className="btn btn--secondary" to={"/encargado/entrega/" + s.id}>Registrar entrega</Link>}
                    {s.estado === "rechazada" && <span className="texto-auxiliar">{s.motivoResolucion || "Rechazada"}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.tipo === "aprobar" && (
        <ModalAprobarSolicitud
          solicitud={modal.solicitud}
          unidades={modal.disponibles}
          onCerrar={() => setModal(null)}
          onConfirmar={async (codigo) => {
            try {
              await acciones.aprobarSolicitud(modal.solicitud.id, codigo, "Aprobada");
              setModal(null);
            } catch (err) {
              setErrorAccion(err.message);
              setModal(null);
            }
          }}
        />
      )}

      {modal?.tipo === "sin-unidades" && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal__fondo" onClick={() => setModal(null)} />
          <div className="modal__caja">
            <h2 className="modal__titulo">No se puede aprobar</h2>
            <p className="texto-auxiliar">{modal.solicitud.equipo} · {modal.solicitud.solicitante}</p>
            {modal.sinUnidades && <div className="aviso aviso--warning">No hay unidades libres disponibles para este equipo.</div>}
            {modal.solicitud.deuda > 0 && <div className="aviso aviso--danger">Solicitante con deuda pendiente de S/ {modal.solicitud.deuda.toFixed(2)}.</div>}
            <div className="modal__acciones">
              <button type="button" className="btn btn--secondary" onClick={() => setModal(null)}>Cerrar</button>
              <button type="button" className="btn btn--destructive" onClick={() => setModal({ tipo: "rechazar", solicitud: modal.solicitud })}>Rechazar solicitud</button>
            </div>
          </div>
        </div>
      )}

      {modal?.tipo === "rechazar" && (
        <ModalRechazarSolicitud
          onCerrar={() => setModal(null)}
          onConfirmar={async (motivoTexto) => {
            try {
              await acciones.rechazarSolicitud(modal.solicitud.id, motivoTexto);
            } catch (err) {
              setErrorAccion(err.message);
            }
            setModal(null);
          }}
        />
      )}
    </>
  );
}
