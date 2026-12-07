import { useState, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import "../../styles/catalogo/solicitarproducto.css";

function calcularDiasEntreFechas(fechaInicioStr, fechaFinStr) {
  if (!fechaInicioStr || !fechaFinStr) return 0;
  const [y1, m1, d1] = fechaInicioStr.split("-").map(Number);
  const [y2, m2, d2] = fechaFinStr.split("-").map(Number);
  if ([y1, m1, d1, y2, m2, d2].some(isNaN)) return 0;
  const dias = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  return dias < 0 ? 0 : dias + 1;
}

function formatearFechaLegible(fechaYmd) {
  if (!fechaYmd || !fechaYmd.includes("-")) return fechaYmd || "";
  const [y, m, d] = fechaYmd.split("-");
  return d + "/" + m + "/" + y;
}

export default function SolicitarProducto() {
  const { equipoId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { equipos, unidades, usuarioActual, acciones } = useAlmacen();

  const producto = useMemo(() => {
    const encontrado = equipos.find((e) => String(e.id) === String(equipoId)) || location.state?.producto || equipos[0];
    if (!encontrado) return null;
    const susUnidades = unidades.filter((u) => String(u.equipoId) === String(encontrado.id) && u.estado !== "baja");
    return {
      ...encontrado,
      disponible: susUnidades.filter((u) => u.estado === "disponible").length,
      existente: susUnidades.length,
    };
  }, [equipos, unidades, equipoId, location.state]);

  const duracionMaximaY = producto?.condiciones?.diasMaximos || 7;
  const ahora = new Date();
  const hoyIso = [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, "0"),
    String(ahora.getDate()).padStart(2, "0"),
  ].join("-");
  const reservaOrigen = location.state?.reserva || null;

  const [fechaInicio, setFechaInicio] = useState(String(reservaOrigen?.inicio || "").slice(0, 10) || hoyIso);
  const [fechaDevolucion, setFechaDevolucion] = useState(String(reservaOrigen?.fin || "").slice(0, 10) || hoyIso);
  const [curso, setCurso] = useState("IN324 Laboratorio de Circuitos Electrónicos - Ing. Elena Rivas");
  const [motivo, setMotivo] = useState("");
  const [aceptoCondiciones, setAceptoCondiciones] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  const diasX = useMemo(() => calcularDiasEntreFechas(fechaInicio, fechaDevolucion), [fechaInicio, fechaDevolucion]);
  const motivoValido = motivo.trim().length >= 20;
  const fechaPasada = Boolean(fechaInicio && fechaInicio < hoyIso);
  const fechasInvalidas = fechaPasada || diasX < 1 || diasX > duracionMaximaY;
  const botonBloqueado = fechasInvalidas || !aceptoCondiciones || !motivoValido || !producto;

  const handleEnviar = async (e) => {
    e.preventDefault();
    setErrorForm("");
    if (botonBloqueado || !usuarioActual) return;

    try {
      await acciones.crearSolicitudOReserva({
        tipo: "solicitud",
        estudianteId: usuarioActual.id,
        equipoId: producto.id,
        fechaInicio,
        fechaFin: fechaDevolucion,
        curso,
        motivo: motivo.trim(),
        reservaId: reservaOrigen?.id,
      });
      navigate("/mis-solicitudes");
    } catch (err) {
      setErrorForm(err.message);
    }
  };

  if (!producto) {
    return <div style={{ padding: "24px" }}>Equipo no encontrado.</div>;
  }

  return (
    <div className="prestamo-page">
      <div className="prestamo-main">
        <section className="cabezal">
          <div className="titular">
            <p><Link to="/catalogo">Catálogo</Link> / {producto.nombre} / Solicitar préstamo</p>
            <h1>Solicitar Préstamo</h1>
          </div>
        </section>

        {errorForm && (
          <div style={{ padding: "12px 16px", marginBottom: "16px", backgroundColor: "var(--color-vencido-suave)", color: "var(--color-vencido)", borderRadius: "4px", border: "1px solid var(--color-vencido)" }}>
            {errorForm}
          </div>
        )}

        <section className="datos">
          <article className="articulo-prestamo">
            <form className="form-prestamo" onSubmit={handleEnviar}>
              <div className="form-section">
                <h3 className="section-subtitle">FECHAS DEL PRÉSTAMO</h3>
                <div className="grid-fechas">
                  <div className="form-group">
                    <label htmlFor="fecha-inicio">FECHA DE INICIO</label>
                    <input type="date" id="fecha-inicio" min={hoyIso} value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="fecha-devolucion">FECHA DE DEVOLUCIÓN</label>
                    <input type="date" id="fecha-devolucion" min={fechaInicio || hoyIso} value={fechaDevolucion} onChange={(e) => setFechaDevolucion(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="duracion">DURACIÓN</label>
                    <input type="text" id="duracion" value={diasX + " de " + duracionMaximaY + " días"} readOnly className="input-duracion" />
                  </div>
                </div>
                <span className="field-help" style={{ color: fechasInvalidas ? "var(--color-vencido)" : undefined }}>
                  {fechaPasada
                    ? "La fecha de inicio no puede ser anterior a hoy."
                    : "La duración máxima de este equipo es de " + duracionMaximaY + " días calendario (mínimo 1 día)."}
                </span>
              </div>

              <div className="form-section">
                <h3 className="section-subtitle">JUSTIFICACIÓN</h3>
                <div className="form-group">
                  <label htmlFor="curso">CURSO ASOCIADO</label>
                  <select id="curso" value={curso} onChange={(e) => setCurso(e.target.value)}>
                    <option value="IN324 Laboratorio de Circuitos Electrónicos - Ing. Elena Rivas">IN324 Laboratorio de Circuitos Electrónicos - Ing. Elena Rivas</option>
                    <option value="IN401 Proyecto Integrador - Ing. Carlos Soto">IN401 Proyecto Integrador - Ing. Carlos Soto</option>
                    <option value="CO210 Fotografía Documental - Lic. Ana Gómez">CO210 Fotografía Documental - Lic. Ana Gómez</option>
                    <option value="DI105 Dibujo Digital - Arq. Marcos Paz">DI105 Dibujo Digital - Arq. Marcos Paz</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="motivo">MOTIVO DE LA SOLICITUD</label>
                  <textarea id="motivo" rows="4" placeholder="Describe para qué usarás el equipo..." value={motivo} onChange={(e) => setMotivo(e.target.value)} />
                  <span className="field-help" style={{ color: motivo.length > 0 && !motivoValido ? "var(--color-vencido)" : undefined }}>
                    Mínimo 20 caracteres ({motivo.trim().length}/20).
                  </span>
                </div>
              </div>

              <div className="form-actions">
                <Link to={"/catalogo/" + producto.id} className="btn-cancelar">Cancelar</Link>
                <button type="submit" className={"btn-enviar " + (botonBloqueado ? "disabled" : "")} disabled={botonBloqueado}>
                  Enviar solicitud
                </button>
              </div>
            </form>
          </article>

          <aside className="aside-prestamo">
            <div className="card-producto">
              <div className="producto-info">
                {producto.imagenUrl ? (
                  <img
                    src={producto.imagenUrl.replace(/^\/public/, "")}
                    alt={producto.nombre}
                    style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "4px", flexShrink: 0 }}
                  />
                ) : (
                  <div className="producto-img-placeholder" />
                )}
                <div className="producto-detalles">
                  <h3>{producto.nombre}</h3>
                  <p className="producto-sub">{producto.marca} · {producto.disponible} de {producto.existente} unidades libres</p>
                </div>
              </div>
              <div className="condiciones-section">
                <h4>CONDICIONES QUE ACEPTAS</h4>
                <p className="condiciones-texto">
                  Devolución el <strong>{formatearFechaLegible(fechaDevolucion)}</strong> antes de las 19:00 en el Almacén H-102 · penalidad de{" "}
                  <strong>S/ {Number(producto.condiciones?.penalidadDia || 15).toFixed(2)}</strong> por día de retraso.
                </p>
                <label className="checkbox-label" htmlFor="condiciones-checkbox">
                  <input type="checkbox" id="condiciones-checkbox" checked={aceptoCondiciones} onChange={(e) => setAceptoCondiciones(e.target.checked)} />
                  <span>Acepto las condiciones del préstamo.</span>
                </label>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
