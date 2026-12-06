import { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { Badge, EstadoVacio, Modal, Campo } from "../../shared/ui";
import { DialogoConfirmacion } from "../../shared/ui/DialogoConfirmacion";
import "../../styles/devoluciones/Devoluciones.css";
import "../../styles/devoluciones/Usuarios.css";

export default function UsuariosPage() {
  const { id } = useParams();
  const { usuarios, solicitudes, equipos, acciones } = useAlmacen();
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroCarrera, setFiltroCarrera] = useState("todas");

  const [confirmarPago, setConfirmarPago] = useState(null);
  const [modalBloqueo, setModalBloqueo] = useState(null);
  const [motivoBloqueo, setMotivoBloqueo] = useState("");

  const estudiantes = useMemo(() => {
    return usuarios
      .filter((u) => u.rol === "estudiante")
      .map((u) => ({
        ...u,
        totalPrestamos: solicitudes.filter((s) => !s.esReservaTabla && String(s.estudianteId) === String(u.id)).length,
      }));
  }, [usuarios, solicitudes]);

  const carreras = useMemo(() => [...new Set(estudiantes.map((e) => e.carrera).filter(Boolean))], [estudiantes]);

  if (id) {
    const est = estudiantes.find((u) => String(u.id) === String(id));
    if (!est) return <EstadoVacio titulo="Estudiante no encontrado" />;
    const historial = solicitudes.filter((s) => !s.esReservaTabla && String(s.estudianteId) === String(est.id));

    return (
      <div className="pagina-devoluciones">
        <div className="contenido">
          <p className="ruta"><Link to="/encargado/usuarios">Usuarios</Link> / Estudiantes / {est.nombre}</p>

          <div className="fila-encabezado">
            <div>
              <h1 className="titulo-pantalla">{est.nombre}</h1>
              <p className="datos-estudiante">
                {est.carrera} · {est.ciclo}.º ciclo · código <span className="codigo">{est.codigo}</span> · <span className="codigo">{est.correo}</span>
              </p>
            </div>

            <div className="botones-encabezado">
              {Number(est.deuda) > 0 && (
                <button type="button" className="btn btn-secundario" onClick={() => setConfirmarPago(est)}>
                  Registrar pago
                </button>
              )}
              <button
                type="button"
                className={"btn " + (est.estado === "bloqueado" ? "btn-primario" : "btn-peligro")}
                onClick={() => {
                  if (est.estado === "bloqueado") {
                    acciones.toggleBloqueoUsuario(est.id, false).catch((err) => acciones.notificar(err.message, 'error'));
                  } else {
                    setMotivoBloqueo("");
                    setModalBloqueo(est);
                  }
                }}
              >
                {est.estado === "bloqueado" ? "Desbloquear cuenta" : "Bloquear cuenta"}
              </button>
            </div>
          </div>

          {Number(est.deuda) > 0 && (
            <div className="alerta alerta-roja alerta-borde aviso-deuda">
              <strong>Aviso de deuda pendiente.</strong> <span className="codigo">S/ {Number(est.deuda).toFixed(2)}</span>.{" "}
              {est.motivoBloqueo || "El estudiante no puede solicitar equipos hasta regularizar."}
            </div>
          )}

          <div className="tarjetas-resumen">
            <div className="resumen"><span className="etiqueta-campo">PRÉSTAMOS</span><span className="resumen-numero codigo">{historial.length}</span></div>
            <div className="resumen"><span className="etiqueta-campo">PENALIDADES</span><span className="resumen-numero numero-ambar codigo">S/ {Number(est.deuda || 0).toFixed(2)}</span></div>
            <div className="resumen">
              <span className="etiqueta-campo">ESTADO</span>
              <Badge variante={est.estado === "bloqueado" || est.deuda > 0 ? "vencido" : "disponible"}>
                {est.estado === "bloqueado" ? "Bloqueado" : est.deuda > 0 ? "Con deuda" : "Habilitado"}
              </Badge>
            </div>
          </div>

          <div className="contenedor-tabla">
            <table className="tabla">
              <thead>
                <tr><th>SOLICITUD / PRÉSTAMO</th><th>EQUIPO Y UNIDAD</th><th>INICIO</th><th>FIN</th><th>ESTADO</th></tr>
              </thead>
              <tbody>
                {historial.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: "center", padding: "24px" }}>Sin préstamos registrados.</td></tr>
                ) : (
                  historial.map((h) => {
                    const eq = equipos.find((e) => String(e.id) === String(h.equipoId));
                    return (
                      <tr key={h.id}>
                        <td className="codigo">{h.codigoPrestamo || h.id}</td>
                        <td>{eq?.nombre || h.equipoId} · <span className="codigo">{h.unidadCodigo || "—"}</span></td>
                        <td className="codigo">{h.fechaInicio}</td>
                        <td className="codigo">{h.fechaFin}</td>
                        <td><Badge variante={h.estado}>{h.estado}</Badge></td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <DialogoConfirmacion
            abierto={Boolean(confirmarPago)}
            titulo="Registrar pago de penalidad"
            mensaje={"¿Confirmas que " + (confirmarPago?.nombre || "") + " canceló S/ " + Number(confirmarPago?.deuda || 0).toFixed(2) + " en Tesorería?"}
            textoConfirmar="Registrar pago"
            esDestructivo={false}
            onCancelar={() => setConfirmarPago(null)}
            onConfirmar={() => acciones.registrarPago(confirmarPago.id).catch((err) => acciones.notificar(err.message, 'error'))}
          />

          <Modal abierto={Boolean(modalBloqueo)} titulo={"Bloquear cuenta · " + (modalBloqueo?.nombre || "")} onCerrar={() => setModalBloqueo(null)}>
            <form onSubmit={(e) => {
              e.preventDefault();
              acciones.toggleBloqueoUsuario(modalBloqueo.id, true, motivoBloqueo || "Bloqueo administrativo").catch((err) => acciones.notificar(err.message, 'error'));
              setModalBloqueo(null);
            }}>
              <Campo label="Motivo del bloqueo" obligatorio>
                <textarea
                  rows={3}
                  required
                  style={{ width: "100%", padding: "8px 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)" }}
                  value={motivoBloqueo}
                  onChange={(e) => setMotivoBloqueo(e.target.value)}
                  placeholder="Indica la razón por la que se bloquea al estudiante..."
                />
              </Campo>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn btn-secundario" onClick={() => setModalBloqueo(null)}>Cancelar</button>
                <button type="submit" className="btn btn-peligro">Bloquear cuenta</button>
              </div>
            </form>
          </Modal>
        </div>
      </div>
    );
  }

  const filtrados = estudiantes.filter((u) => {
    if (filtroCarrera !== "todas" && u.carrera !== filtroCarrera) return false;
    if (filtroEstado === "deuda" && !(Number(u.deuda) > 0)) return false;
    if (filtroEstado === "bloqueado" && u.estado !== "bloqueado") return false;
    if (filtroEstado === "activo" && (u.estado === "bloqueado" || Number(u.deuda) > 0)) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return (u.nombre || "").toLowerCase().includes(q) || (u.codigo || "").toLowerCase().includes(q) || (u.correo || "").toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="pagina-devoluciones">
      <div className="contenido">
        <h1 className="titulo-pantalla">Gestión de usuarios</h1>
        <p className="texto-ayuda">
          {estudiantes.length} estudiantes · {estudiantes.filter((u) => Number(u.deuda) > 0).length} con deuda · {estudiantes.filter((u) => u.estado === "bloqueado").length} bloqueados
        </p>

        <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
          <select className="campo" style={{ width: "220px" }} value={filtroCarrera} onChange={(e) => setFiltroCarrera(e.target.value)}>
            <option value="todas">Carrera: todas</option>
            {carreras.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="campo" style={{ width: "200px" }} value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="todos">Estado: todos</option>
            <option value="activo">Habilitados</option>
            <option value="deuda">Con deuda</option>
            <option value="bloqueado">Bloqueados</option>
          </select>
          <input className="campo" style={{ flex: 1, minWidth: "240px" }} type="search" placeholder="Buscar por nombre, código o correo..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>

        <div className="contenedor-tabla">
          <table className="tabla">
            <thead>
              <tr><th>USUARIO</th><th>CARRERA</th><th>PRÉSTAMOS</th><th>DEUDA</th><th>ESTADO</th><th>ACCIÓN</th></tr>
            </thead>
            <tbody>
              {filtrados.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{u.nombre}</div>
                    <div className="codigo" style={{ fontSize: "0.8rem", color: "var(--color-texto-secundario)" }}>{u.codigo}</div>
                  </td>
                  <td>{u.carrera}</td>
                  <td className="codigo">{u.totalPrestamos}</td>
                  <td className="codigo" style={{ color: u.deuda > 0 ? "var(--color-vencido)" : "inherit", fontWeight: u.deuda > 0 ? 700 : 400 }}>
                    {u.deuda > 0 ? "S/ " + Number(u.deuda).toFixed(2) : "—"}
                  </td>
                  <td>
                    <Badge variante={u.estado === "bloqueado" ? "vencido" : u.deuda > 0 ? "pendiente" : "disponible"}>
                      {u.estado === "bloqueado" ? "Bloqueado" : u.deuda > 0 ? "Con deuda" : "Habilitado"}
                    </Badge>
                  </td>
                  <td>
                    <Link to={"/encargado/usuarios/" + u.id} style={{ color: "var(--color-primario)", fontWeight: 600 }}>
                      Ver historial
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
