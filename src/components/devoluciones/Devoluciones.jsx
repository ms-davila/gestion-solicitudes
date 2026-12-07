import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import "../../styles/devoluciones/Devoluciones.css";

export default function Devoluciones() {
  const { solicitudes, usuarios, equipos, acciones } = useAlmacen();
  const [searchParams, setSearchParams] = useSearchParams();
  const entregados = useMemo(
    () => solicitudes.filter((s) => !s.esReservaTabla && s.estado === "entregada"),
    [solicitudes]
  );

  const ahora = new Date();
  const hoyLocal = [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, "0"),
    String(ahora.getDate()).padStart(2, "0"),
  ].join("-");

  const [codigo, setCodigo] = useState(() => searchParams.get("prestamo") || entregados[0]?.codigoPrestamo || "");
  const [estadoRetorno, setEstadoRetorno] = useState("sin");
  const [fechaRetorno, setFechaRetorno] = useState(hoyLocal);
  const [faltantes, setFaltantes] = useState([]);
  const [descripcion, setDescripcion] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const recienDevueltoRef = useRef(false);

  const paramPrestamo = searchParams.get("prestamo");
  useEffect(() => {
    if (recienDevueltoRef.current) {
      recienDevueltoRef.current = false;
      return;
    }
    if (paramPrestamo) setCodigo(paramPrestamo);
    else if (!codigo && entregados[0]?.codigoPrestamo) setCodigo(entregados[0].codigoPrestamo);
  }, [paramPrestamo, entregados]);

  const prestamo = useMemo(
    () => entregados.find((s) => (s.codigoPrestamo || "").toUpperCase() === codigo.trim().toUpperCase()),
    [entregados, codigo]
  );

  const estudiante = usuarios.find((u) => String(u.id) === String(prestamo?.estudianteId));
  const equipo = equipos.find((e) => String(e.id) === String(prestamo?.equipoId));
  const accesoriosLista = prestamo?.entrega?.accesoriosEntregados || equipo?.accesorios || [];

  const diasRetraso = useMemo(() => {
    if (!prestamo?.fechaFin || !fechaRetorno) return 0;
    const fFin = String(prestamo.fechaFin).slice(0, 10);
    const fRet = String(fechaRetorno).slice(0, 10);
    const diff = Math.round((new Date(fRet) - new Date(fFin)) / 86400000);
    return Math.max(0, diff);
  }, [prestamo, fechaRetorno]);

  const penalidadDia = equipo?.condiciones?.penalidadDia || 10;
  const penalidad = diasRetraso * penalidadDia;

  const toggleFaltante = (acc) => {
    setFaltantes((prev) => prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]);
  };

  const registrar = async () => {
    if (!prestamo) {
      setMensaje({ tipo: "roja", texto: "No encontramos un préstamo vigente con ese código." });
      return;
    }
    try {
      await acciones.devolverEquipo(prestamo.id, {
      equipoId: prestamo.equipoId,
      fechaRetorno,
      fechaDevolucion: fechaRetorno,
      estadoRetorno,
      accesoriosDevueltos: accesoriosLista.filter((acc) => !faltantes.includes(acc)),
      accesoriosFaltantes: faltantes,
      observaciones: descripcion || "Retorno registrado",
    });
    recienDevueltoRef.current = true;
    setMensaje({ tipo: "verde", texto: "Devolución registrada correctamente para " + prestamo.codigoPrestamo + "." });
    setFaltantes([]);
    setDescripcion("");
    setEstadoRetorno("sin");
    setCodigo("");
    if (searchParams.has("prestamo")) setSearchParams({}, { replace: true });
    } catch (err) {
      setMensaje({ tipo: "roja", texto: err.message });
    }
  };

  return (
    <div className="pagina-devoluciones">
      <div className="contenido">
        <h1 className="titulo-pantalla">Registrar devolución</h1>
        <p className="texto-ayuda">Verificación de retorno, accesorios, penalidades y estado de la unidad</p>

        {mensaje && <div id="mensaje" className={"alerta alerta-" + mensaje.tipo}>{mensaje.texto}</div>}

        <div className="columnas">
          <section className="tarjeta">
            <label className="etiqueta-campo">BUSCAR PRÉSTAMO VIGENTE</label>
            <div className="fila-buscar">
              <input className="campo codigo" type="text" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej: PRE-2026-0001" />
              <select className="campo codigo" style={{ maxWidth: "240px" }} value={prestamo?.codigoPrestamo || ""} onChange={(e) => setCodigo(e.target.value)}>
                <option value="">Elegir vigente...</option>
                {entregados.map((s) => <option key={s.id} value={s.codigoPrestamo}>{s.codigoPrestamo} · {s.unidadCodigo}</option>)}
              </select>
            </div>

            {prestamo ? (
              <>
                <div className="datos-prestamo">
                  <div className="dato"><span className="etiqueta-campo">ESTUDIANTE</span><span>{estudiante?.nombre}</span></div>
                  <div className="dato"><span className="etiqueta-campo">EQUIPO Y UNIDAD</span><span>{equipo?.nombre} · <span className="codigo">{prestamo.unidadCodigo}</span></span></div>
                  <div className="dato"><span className="etiqueta-campo">DEVOLUCIÓN PACTADA</span><span className="codigo">{prestamo.fechaFin}</span></div>
                  <div className="dato"><span className="etiqueta-campo">RETORNO REAL</span><span className="codigo">{fechaRetorno}</span></div>
                </div>

                <h2 className="subtitulo-seccion">VERIFICACIÓN DE ACCESORIOS</h2>
                <hr className="linea" />
                {accesoriosLista.map((acc) => (
                  <label className="accesorio" key={acc}>
                    <input type="checkbox" checked={!faltantes.includes(acc)} onChange={() => toggleFaltante(acc)} />
                    <span className="accesorio-nombre">{acc}</span>
                    <span className="texto-faltante">faltante</span>
                  </label>
                ))}

                <div className="fila-estado">
                  <div className="grupo-estado">
                    <label className="etiqueta-campo">ESTADO DE RETORNO</label>
                    <div className="opciones-estado">
                      <button type="button" className={"opcion" + (estadoRetorno === "sin" ? " opcion-activa-verde" : "")} onClick={() => setEstadoRetorno("sin")}>Sin novedades</button>
                      <button type="button" className={"opcion" + (estadoRetorno === "danado" ? " opcion-activa-roja" : "")} onClick={() => setEstadoRetorno("danado")}>Con daños</button>
                      <button type="button" className={"opcion" + (estadoRetorno === "faltante" ? " opcion-activa-roja" : "")} onClick={() => setEstadoRetorno("faltante")}>Faltantes</button>
                    </div>
                  </div>
                  <div className="grupo-fecha">
                    <label className="etiqueta-campo">FECHA DE RETORNO</label>
                    <input className="campo codigo" type="date" value={fechaRetorno} onChange={(e) => setFechaRetorno(e.target.value)} />
                  </div>
                </div>

                {diasRetraso <= 0 ? (
                  <div className="alerta alerta-verde">
                    <b>Devolución a tiempo · 0 días de retraso.</b> Sin penalidad económica.
                  </div>
                ) : (
                  <div className="alerta alerta-roja">
                    <b>{diasRetraso} días de retraso.</b> Penalidad calculada: <b className="codigo">S/ {penalidad.toFixed(2)}</b> (S/ {penalidadDia}.00/día).
                  </div>
                )}

                <div className="botones-fila">
                  <button type="button" className="boton boton-primario" onClick={registrar}>Registrar devolución</button>
                </div>
              </>
            ) : (
              <div className="alerta alerta-amarilla">Ingresa o selecciona un código de préstamo vigente para registrar su devolución.</div>
            )}
          </section>

          {estadoRetorno !== "sin" && (
            <section className="tarjeta">
              <h2 className="titulo-seccion">Registrar daños o faltantes</h2>
              <p className="texto-ayuda">La unidad pasará automáticamente a «En mantenimiento».</p>
              <label className="etiqueta-campo">OBSERVACIONES DEL DAÑO O FALTANTE</label>
              <textarea className="campo area-texto" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Describe el estado o piezas faltantes..." />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
