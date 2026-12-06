import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
import "../../styles/aprobacion y entrega/base.css";
import "../../styles/aprobacion y entrega/layout.css";
import "../../styles/aprobacion y entrega/componentes.css";
import "../../styles/aprobacion y entrega/historia4.css";

export default function VigentesPage() {
  const { solicitudes, usuarios, acciones } = useAlmacen();
  const [searchParams] = useSearchParams();
  const soloVencidos = searchParams.get("filtro") === "vencidos";
  const [modalRenovar, setModalRenovar] = useState(null);
  const [nuevaFecha, setNuevaFecha] = useState("");

  useEffect(() => {
    document.title = "Préstamos vigentes · Almacén de Equipos";
  }, []);

  const ahora = new Date();
  const hoy = [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, "0"),
    String(ahora.getDate()).padStart(2, "0"),
  ].join("-");

  const grupos = useMemo(() => {
    const vigentes = solicitudes.filter((s) => !s.esReservaTabla && s.estado === "entregada").map((s) => {
      const est = usuarios.find((u) => String(u.id) === String(s.estudianteId));
      const fechaFinNorm = String(s.fechaFin || "").slice(0, 10);
      const diff = Math.round((new Date(fechaFinNorm) - new Date(hoy)) / 86400000);
      return {
        ...s,
        codigo: s.codigoPrestamo || s.id,
        unidad: s.unidadCodigo,
        estudiante: est?.nombre || s.estudianteId,
        vence: fechaFinNorm,
        diff,
      };
    });

    return [
      {
        clave: "vencidos",
        titulo: "Vencidos",
        columna: "Retraso",
        claseFila: "tabla__fila--vencido",
        acciones: "registrar",
        filas: vigentes.filter((v) => v.diff < 0).map((v) => ({ ...v, indicador: "vencido", texto: Math.abs(v.diff) + " d de retraso" })),
      },
      {
        clave: "hoy",
        titulo: "Vencen hoy",
        columna: "Estado",
        claseFila: "tabla__fila--hoy",
        acciones: "registrar",
        filas: vigentes.filter((v) => v.diff === 0).map((v) => ({ ...v, indicador: "hoy", texto: "vence hoy" })),
      },
      {
        clave: "curso",
        titulo: "En curso",
        columna: "Días restantes",
        claseFila: "",
        acciones: "curso",
        filas: vigentes.filter((v) => v.diff > 0).map((v) => ({ ...v, indicador: v.diff <= 2 ? "pronto" : "normal", texto: "vence en " + v.diff + " d" })),
      },
    ].filter((g) => !soloVencidos || g.clave === "vencidos");
  }, [solicitudes, usuarios, hoy, soloVencidos]);

  const totalPrestamos = grupos.reduce((sum, g) => sum + g.filas.length, 0);

  return (
    <>
      <div className="encabezado-pantalla">
        <div>
          <h1 className="titulo-pantalla">{soloVencidos ? "Préstamos vencidos" : "Préstamos vigentes"}</h1>
          <p className="texto-auxiliar">{totalPrestamos} préstamos en seguimiento</p>
        </div>
      </div>

      {totalPrestamos === 0 ? (
        <EstadoVacio titulo="No hay préstamos en esta vista" />
      ) : (
        grupos.map((grupo) => (
          <section key={grupo.clave} className={"grupo grupo--" + grupo.clave}>
            <h2 className="subtitulo">
              {grupo.titulo} <span className="grupo__contador">{grupo.filas.length}</span>
            </h2>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Préstamo</th><th>Unidad</th><th>Estudiante</th><th>Vencimiento</th><th>{grupo.columna}</th><th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {grupo.filas.map((fila) => (
                    <tr key={fila.codigo} className={"tabla__fila " + grupo.claseFila}>
                      <td className="codigo">{fila.codigo}</td>
                      <td className="codigo">{fila.unidad}</td>
                      <td>{fila.estudiante}</td>
                      <td className="codigo">{fila.vence}</td>
                      <td><span className={"indicador indicador--" + fila.indicador}>{fila.texto}</span></td>
                      <td className="tabla__acciones">
                        <Link className="btn btn--primary" to={"/encargado/devoluciones?prestamo=" + fila.codigo}>
                          {grupo.acciones === "registrar" ? "Registrar devolución" : "Devolución"}
                        </Link>
                        {grupo.acciones === "curso" && (
                          <button
                            type="button"
                            className="btn btn--tertiary"
                            onClick={() => {
                              setModalRenovar(fila);
                              setNuevaFecha(fila.vence);
                            }}
                          >
                            Renovar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}

      {modalRenovar && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal__fondo" onClick={() => setModalRenovar(null)} />
          <div className="modal__caja">
            <h2 className="modal__titulo">Renovar préstamo {modalRenovar.codigo}</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                await acciones.renovarPrestamo(modalRenovar.id, nuevaFecha);
              } catch (err) {
                acciones.notificar(err.message, 'error');
              }
              setModalRenovar(null);
            }}>
              <div className="campo">
                <label className="campo__etiqueta">Nueva fecha de devolución</label>
                <input type="date" className="campo__input codigo" value={nuevaFecha} min={modalRenovar.vence} onChange={(e) => setNuevaFecha(e.target.value)} required />
              </div>
              <div className="modal__acciones">
                <button type="button" className="btn btn--secondary" onClick={() => setModalRenovar(null)}>Cancelar</button>
                <button type="submit" className="btn btn--primary">Confirmar renovación</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
