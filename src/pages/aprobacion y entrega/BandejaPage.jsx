import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";

export const SOLICITUDES = [];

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
      .filter((s) => s.tipo !== "reserva")
      .map((s) => {
        const est = usuarios.find((u) => u.id === s.estudianteId);
        const eq = equipos.find((e) => e.id === s.equipoId);
        return {
          ...s,
          solicitante: est?.nombre || s.estudianteId,
          carrera: est ? est.carrera + " · " + est.ciclo + ".º" : "",
          deuda: Number(est?.deuda || 0),
          equipo: eq?.nombre || s.equipoId,
          categoria: eq?.categoria || "",
          fechas: s.fechaInicio + " → " + s.fechaFin,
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
        return (
          s.solicitante.toLowerCase().includes(q) ||
          s.equipo.toLowerCase().includes(q) ||
          (s.curso || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pestana, enviadas, aprobadas, rechazadas, filtroCategoria, busqueda]);

  const solicitudesConDeuda = enviadas.filter((s) => s.deuda > 0);
  const totalDeudas = solicitudesConDeuda.reduce((sum, s) => sum + s.deuda, 0);
  const categorias = [...new Set(equipos.map((e) => e.categoria))];

  const abrirAprobar = (sol) => {
    setErrorAccion("");
    const disponibles = unidades.filter((u) => u.equipoId === sol.equipoId && u.estado === "disponible");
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

      {errorAccion && (
        <div className="aviso aviso--danger" role="alert">{errorAccion}</div>
      )}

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
              <tr>
                <th>Solicitante</th>
                <th>Equipo</th>
                <th>Fechas</th>
                <th>Motivo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {listaActiva.map((s) => (
                <tr key={s.id} className={"tabla__fila" + (s.deuda ? " tabla__fila--deuda" : "")}>
                  <td>
                    <span className="tabla__principal">{s.solicitante}</span>
                    {s.deuda > 0 ? (
                      <span className="badge badge--deuda">Deuda S/ {s.deuda.toFixed(2)}</span>
                    ) : (
                      <span className="texto-auxiliar">{s.carrera}</span>
                    )}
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
                    {s.estado === "aprobada" && (
                      <Link className="btn btn--secondary" to={"/encargado/entrega/" + s.id}>Registrar entrega</Link>
                    )}
                    {s.estado === "rechazada" && (
                      <span className="texto-auxiliar">{s.motivoResolucion || "Rechazada"}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.tipo === "aprobar" && (
        <ModalAprobar
          solicitud={modal.solicitud}
          unidades={modal.disponibles}
          onCerrar={() => setModal(null)}
          onConfirmar={(codigo) => {
            try {
              acciones.aprobarSolicitud(modal.solicitud.id, codigo, "Aprobada");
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
        <ModalRechazar
          onCerrar={() => setModal(null)}
          onConfirmar={(motivoTexto) => {
            acciones.rechazarSolicitud(modal.solicitud.id, motivoTexto);
            setModal(null);
          }}
        />
      )}
    </>
  );
}

function ModalAprobar({ solicitud, unidades, onCerrar, onConfirmar }) {
  const [unidad, setUnidad] = useState(unidades[0]?.codigo || "");
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__fondo" onClick={onCerrar} />
      <div className="modal__caja">
        <h2 className="modal__titulo">Aprobar solicitud</h2>
        <p className="texto-auxiliar">{solicitud.equipo} · {solicitud.solicitante} · <span className="codigo">{solicitud.fechas}</span></p>
        <form onSubmit={(e) => { e.preventDefault(); onConfirmar(unidad); }}>
          <fieldset className="campo-grupo">
            <legend className="campo__etiqueta">Asigna una unidad</legend>
            {unidades.map((u) => (
              <label className="opcion-unidad" key={u.codigo}>
                <input type="radio" name="unidad" value={u.codigo} checked={unidad === u.codigo} onChange={() => setUnidad(u.codigo)} />
                <span className="codigo">{u.codigo}</span>
                <span className="texto-auxiliar">{u.ubicacion}</span>
                <span className="badge badge--disponible">Disponible</span>
              </label>
            ))}
          </fieldset>
          <div className="modal__acciones">
            <button type="button" className="btn btn--secondary" onClick={onCerrar}>Cancelar</button>
            <button type="submit" className="btn btn--primary" disabled={!unidad}>Aprobar y asignar unidad</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ModalRechazar({ onCerrar, onConfirmar }) {
  const [motivo, setMotivo] = useState("Sin unidades disponibles");
  const [detalle, setDetalle] = useState("");
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__fondo" onClick={onCerrar} />
      <div className="modal__caja">
        <h2 className="modal__titulo">Rechazar solicitud</h2>
        <form onSubmit={(e) => { e.preventDefault(); onConfirmar(motivo + (detalle ? ": " + detalle : "")); }}>
          <div className="campo">
            <label className="campo__etiqueta">Motivo</label>
            <select className="campo__input" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
              <option>Sin unidades disponibles</option>
              <option>Falta autorización del docente</option>
              <option>Penalidad pendiente</option>
              <option>Otro</option>
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta">Detalle</label>
            <textarea className="campo__input" rows={4} value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Explica al estudiante el motivo..." />
          </div>
          <div className="modal__acciones">
            <button type="button" className="btn btn--secondary" onClick={onCerrar}>Cancelar</button>
            <button type="submit" className="btn btn--destructive">Rechazar solicitud</button>
          </div>
        </form>
      </div>
    </div>
  );
}
