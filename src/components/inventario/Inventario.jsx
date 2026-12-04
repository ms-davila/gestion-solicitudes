import React, { useState, useMemo, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";

const POR_PAGINA = 8;

export default function Inventario() {
  const { equipos, unidades } = useAlmacen();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [categoria, setCategoria] = useState("todas");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState(() => searchParams.get("q") || "");
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setBusqueda(searchParams.get("q") || "");
    setPagina(1);
  }, [searchParams]);

  const categorias = useMemo(() => [...new Set(equipos.map((e) => e.categoria))], [equipos]);

  const filas = useMemo(() => {
    return equipos
      .map((eq) => {
        const susU = unidades.filter((u) => u.equipoId === eq.id);
        const libres = susU.filter((u) => u.estado === "disponible").length;
        const prestadas = susU.filter((u) => u.estado === "prestada").length;
        const mant = susU.filter((u) => u.estado === "mantenimiento").length;
        const baja = susU.filter((u) => u.estado === "baja").length;
        return {
          ...eq,
          foto: (eq.imagenUrl || "").replace(/^\/public/, ""),
          susU,
          libres,
          prestadas,
          mant,
          baja,
        };
      })
      .filter((eq) => {
        if (categoria !== "todas" && eq.categoria !== categoria) return false;
        if (estadoFiltro === "libres" && eq.libres === 0) return false;
        if (estadoFiltro === "sin_libres" && eq.libres > 0) return false;
        if (estadoFiltro === "mantenimiento" && eq.mant === 0) return false;
        if (estadoFiltro === "prestadas" && eq.prestadas === 0) return false;
        if (busqueda.trim()) {
          const q = busqueda.toLowerCase();
          const match =
            eq.nombre.toLowerCase().includes(q) ||
            eq.marca.toLowerCase().includes(q) ||
            eq.modelo.toLowerCase().includes(q) ||
            eq.susU.some((u) => u.codigo.toLowerCase().includes(q));
          if (!match) return false;
        }
        return true;
      });
  }, [equipos, unidades, categoria, estadoFiltro, busqueda]);

  const totalPaginas = Math.ceil(filas.length / POR_PAGINA) || 1;
  const pagActual = Math.min(Math.max(1, pagina), totalPaginas);
  const visibles = filas.slice((pagActual - 1) * POR_PAGINA, pagActual * POR_PAGINA);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", color: "var(--color-primario-oscuro)" }}>Inventario de equipos</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--color-texto-secundario)" }}>
            {equipos.length} modelos · {unidades.length} unidades registradas en el Almacén H-102
          </p>
        </div>
        <Link to="/encargado/inventario/nuevo" className="btn btn-primario">+ Nuevo equipo</Link>
      </div>

      <div className="barra-filtros" style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <select
          value={categoria}
          onChange={(e) => { setCategoria(e.target.value); setPagina(1); }}
          style={{ height: "40px", padding: "0 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)" }}
        >
          <option value="todas">Categoría: todas</option>
          {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={estadoFiltro}
          onChange={(e) => { setEstadoFiltro(e.target.value); setPagina(1); }}
          style={{ height: "40px", padding: "0 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)" }}
        >
          <option value="todos">Estado: todos</option>
          <option value="libres">Con unidades libres</option>
          <option value="prestadas">Con unidades prestadas</option>
          <option value="mantenimiento">En mantenimiento</option>
          <option value="sin_libres">Sin unidades libres</option>
        </select>

        <input
          type="search"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
          placeholder="Buscar equipo, marca o código INV-..."
          style={{ flex: 1, minWidth: "240px", height: "40px", padding: "0 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)", fontFamily: "var(--fuente-mono)", fontSize: "0.85rem" }}
        />
      </div>

      {filas.length === 0 ? (
        <EstadoVacio
          titulo="Ningún equipo coincide con estos filtros"
          descripcion="Prueba con otra categoría o limpia la búsqueda."
          accion={
            <button type="button" className="btn btn-secundario" onClick={() => { setCategoria("todas"); setEstadoFiltro("todos"); setBusqueda(""); }}>
              Limpiar filtros
            </button>
          }
        />
      ) : (
        <div className="tabla-contenedor">
          <table className="tabla-base">
            <thead>
              <tr>
                <th>Foto</th>
                <th>Equipo</th>
                <th>Marca y modelo</th>
                <th>Categoría</th>
                <th>Unidades por estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((eq) => (
                <tr key={eq.id}>
                  <td>
                    <div style={{ width: "48px", height: "48px", borderRadius: "4px", overflow: "hidden", backgroundColor: "#EEF2F3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {eq.foto ? <img src={eq.foto} alt={eq.nombre} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "0.7rem" }}>1:1</span>}
                    </div>
                  </td>
                  <td>
                    <strong style={{ cursor: "pointer", color: "var(--color-primario-oscuro)" }} onClick={() => navigate("/encargado/inventario/" + eq.id)}>
                      {eq.nombre}
                    </strong>
                  </td>
                  <td style={{ color: "var(--color-texto-secundario)" }}>{eq.marca} · {eq.modelo}</td>
                  <td>{eq.categoria}</td>
                  <td className="codigo-mono" style={{ fontSize: "0.8rem" }}>
                    <span style={{ color: "var(--color-exito)", fontWeight: 600 }}>{eq.libres} libres</span>
                    {eq.prestadas > 0 && <span style={{ color: "var(--color-primario)" }}> · {eq.prestadas} prestadas</span>}
                    {eq.mant > 0 && <span style={{ color: "var(--color-advertencia)" }}> · {eq.mant} mant.</span>}
                    {eq.baja > 0 && <span style={{ color: "var(--color-texto-secundario)" }}> · {eq.baja} baja</span>}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <div style={{ display: "flex", gap: "12px", fontSize: "0.86rem", fontWeight: 600 }}>
                      <Link to={"/encargado/inventario/" + eq.id} style={{ color: "var(--color-primario)" }}>Unidades</Link>
                      <Link to={"/encargado/inventario/" + eq.id + "?tab=condiciones"} style={{ color: "var(--color-primario)" }}>Condiciones</Link>
                      <Link to={"/encargado/inventario/" + eq.id + "/editar"} style={{ color: "var(--color-texto-secundario)" }}>Editar</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "var(--color-fondo)", borderTop: "1px solid var(--color-borde)", fontSize: "0.85rem" }}>
            <span style={{ color: "var(--color-texto-secundario)" }}>
              Mostrando {((pagActual - 1) * POR_PAGINA) + 1} a {Math.min(pagActual * POR_PAGINA, filas.length)} de {filas.length} modelos
            </span>
            <div style={{ display: "flex", gap: "6px" }}>
              <button type="button" className="btn btn-secundario" style={{ minHeight: "34px", padding: "0 10px" }} disabled={pagActual <= 1} onClick={() => setPagina((p) => p - 1)}>‹</button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={"btn " + (n === pagActual ? "btn-primario" : "btn-secundario")}
                  style={{ minHeight: "34px", padding: "0 12px" }}
                  onClick={() => setPagina(n)}
                >
                  {n}
                </button>
              ))}
              <button type="button" className="btn btn-secundario" style={{ minHeight: "34px", padding: "0 10px" }} disabled={pagActual >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>›</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
