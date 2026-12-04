import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
import TarjetaEquipo from "./TarjetaEquipo";
import FiltrosCatalogo from "./FiltrosCatalogo";
import "../../styles/catalogo/catalogo.css";

const CATEGORIAS_DEFINIDAS = [
  { id: "robotica", valor: "Robotica", label: "Robótica" },
  { id: "medicion", valor: "Medicion", label: "Medición" },
  { id: "electronica", valor: "Electronica", label: "Electrónica" },
  { id: "audiovisual", valor: "Audiovisual", label: "Audiovisual" },
  { id: "computo", valor: "Computo", label: "Cómputo" },
  { id: "redes", valor: "Redes", label: "Redes" },
  { id: "labfis", valor: "LabFis", label: "Lab. de Física" }
];

const ITEMS_POR_PAGINA = 8;

function normalizar(texto) {
  return (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function coincideCategoria(catProducto, valFiltro) {
  const cProd = normalizar(catProducto);
  const cFiltro = normalizar(valFiltro);
  if (cProd === cFiltro) return true;
  if (cFiltro === "labfis" && (cProd.includes("fisica") || cProd.includes("labfis"))) return true;
  return false;
}

export default function Catalogo() {
  const { equipos, unidades } = useAlmacen();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tabCategoria, setTabCategoria] = useState("todas");
  const [draftCategorias, setDraftCategorias] = useState([]);
  const [draftDispo, setDraftDispo] = useState("todos");
  const [draftDurac, setDraftDurac] = useState("99");
  const [orden, setOrden] = useState("disponibles");

  const [filtrosAplicados, setFiltrosAplicados] = useState({ categorias: [], dispo: "todos", durac: "99", activo: false });
  const [busqueda, setBusqueda] = useState(() => searchParams.get("q") || "");
  const [paginaActual, setPaginaActual] = useState(1);

  useEffect(() => {
    setBusqueda(searchParams.get("q") || "");
    setPaginaActual(1);
  }, [searchParams]);

  const productosAlmacen = useMemo(() => {
    return equipos
      .map((eq) => {
        const susUnidades = unidades.filter((u) => u.equipoId === eq.id && u.estado !== "baja");
        return {
          ...eq,
          foto: (eq.imagenUrl || "").replace(/^\/public/, ""),
          disponible: susUnidades.filter((u) => u.estado === "disponible").length,
          existente: susUnidades.length,
          diasMaximos: eq.condiciones?.diasMaximos || 7,
          codigosUnidades: susUnidades.map((u) => u.codigo)
        };
      })
      .filter((p) => p.existente > 0);
  }, [equipos, unidades]);

  const conteoPorCategoria = useMemo(() => {
    const conteos = {};
    CATEGORIAS_DEFINIDAS.forEach((cat) => {
      conteos[cat.valor] = productosAlmacen.filter((prod) => coincideCategoria(prod.categoria, cat.valor)).length;
    });
    return conteos;
  }, [productosAlmacen]);

  const handleLimpiarTodo = () => {
    setTabCategoria("todas");
    setDraftCategorias([]);
    setDraftDispo("todos");
    setDraftDurac("99");
    setFiltrosAplicados({ categorias: [], dispo: "todos", durac: "99", activo: false });
    setBusqueda("");
    setPaginaActual(1);
  };

  const productosFiltrados = useMemo(() => {
    const lista = productosAlmacen.filter((prod) => {
      if (busqueda.trim() !== "") {
        const q = normalizar(busqueda);
        const match =
          normalizar(prod.id).includes(q) ||
          normalizar(prod.nombre).includes(q) ||
          normalizar(prod.marca).includes(q) ||
          normalizar(prod.modelo).includes(q) ||
          normalizar(prod.categoria).includes(q) ||
          prod.codigosUnidades.some((c) => normalizar(c).includes(q));
        if (!match) return false;
      }

      if (filtrosAplicados.activo) {
        if (filtrosAplicados.categorias.length > 0) {
          const ok = filtrosAplicados.categorias.some((c) => coincideCategoria(prod.categoria, c));
          if (!ok) return false;
        }
        if (filtrosAplicados.dispo === "UniLibres" && prod.disponible <= 0) return false;
        if (filtrosAplicados.durac !== "99" && prod.diasMaximos > Number(filtrosAplicados.durac)) return false;
      }
      return true;
    });

    return [...lista].sort((a, b) => {
      if (orden === "nombre") return a.nombre.localeCompare(b.nombre);
      if (orden === "categoria") return a.categoria.localeCompare(b.categoria);
      return b.disponible - a.disponible;
    });
  }, [productosAlmacen, filtrosAplicados, busqueda, orden]);

  const totalItems = productosFiltrados.length;
  const totalPaginas = Math.ceil(totalItems / ITEMS_POR_PAGINA) || 1;
  const paginaValida = Math.min(Math.max(1, paginaActual), totalPaginas);
  const inicioIdx = (paginaValida - 1) * ITEMS_POR_PAGINA;
  const productosEnPagina = productosFiltrados.slice(inicioIdx, inicioIdx + ITEMS_POR_PAGINA);

  return (
    <div className="catalogo-page">
      <div className="catalogo-cabecera">
        <div>
          <h1>Catálogo de equipos</h1>
          <p className="catalogo-subtitulo">
            {productosFiltrados.filter((p) => p.disponible > 0).length} de {totalItems} equipos con unidades disponibles · Almacén H-102
          </p>
        </div>

        <div className="catalogo-herramientas">
          <input
            type="search"
            className="catalogo-select"
            style={{ width: "240px", cursor: "text", fontFamily: "var(--font-codigo)", fontSize: "0.84rem" }}
            placeholder="Filtrar por nombre o código..."
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }}
          />
          <select className="catalogo-select" value={orden} onChange={(e) => setOrden(e.target.value)}>
            <option value="disponibles">Ordenar: más disponibles</option>
            <option value="nombre">Ordenar: nombre (A-Z)</option>
            <option value="categoria">Ordenar: categoría</option>
          </select>
        </div>
      </div>

      <div className="catalogo-tabs" role="tablist" aria-label="Categorías rápidas">
        <button
          type="button"
          className={"catalogo-tab " + (tabCategoria === "todas" && filtrosAplicados.categorias.length === 0 ? "is-active" : "")}
          onClick={() => { setTabCategoria("todas"); setDraftCategorias([]); setFiltrosAplicados((p) => ({ ...p, categorias: [] })); setPaginaActual(1); }}
        >
          <span>Todos</span>
          <span className="catalogo-tab-count">{productosAlmacen.length}</span>
        </button>

        {CATEGORIAS_DEFINIDAS.filter((c) => conteoPorCategoria[c.valor] > 0).map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={"catalogo-tab " + (tabCategoria === cat.valor ? "is-active" : "")}
            onClick={() => { setTabCategoria(cat.valor); setDraftCategorias([cat.valor]); setFiltrosAplicados((p) => ({ ...p, categorias: [cat.valor], activo: true })); setPaginaActual(1); }}
          >
            <span>{cat.label}</span>
            <span className="catalogo-tab-count">{conteoPorCategoria[cat.valor]}</span>
          </button>
        ))}
      </div>

      <div className="catalogo-layout">
        <FiltrosCatalogo
          categorias={CATEGORIAS_DEFINIDAS}
          conteoPorCategoria={conteoPorCategoria}
          draftCategorias={draftCategorias}
          onToggleCategoria={(val) => setDraftCategorias((p) => (p.includes(val) ? p.filter((x) => x !== val) : [...p, val]))}
          draftDispo={draftDispo}
          onChangeDispo={setDraftDispo}
          draftDurac={draftDurac}
          onChangeDurac={setDraftDurac}
          onAplicar={(e) => {
            if (e) e.preventDefault();
            setTabCategoria("todas");
            setFiltrosAplicados({ categorias: [...draftCategorias], dispo: draftDispo, durac: draftDurac, activo: true });
            setPaginaActual(1);
          }}
          onLimpiar={handleLimpiarTodo}
        />

        <div>
          {totalItems === 0 ? (
            <EstadoVacio
              titulo="Ningún equipo coincide con estos filtros"
              descripcion="Prueba ampliando la duración máxima o limpiando los filtros seleccionados."
              accion={<button type="button" className="btn btn-primario" onClick={handleLimpiarTodo}>Ver todos los equipos</button>}
            />
          ) : (
            <div className="catalogo-grid">
              {productosEnPagina.map((prod) => (
                <TarjetaEquipo key={prod.id} prod={prod} onClick={() => navigate("/catalogo/" + prod.id)} />
              ))}
            </div>
          )}

          <div className="catalogo-paginacion">
            <span className="catalogo-paginacion-texto">
              {totalItems === 0 ? "Mostrando 0 de 0 equipos" : "Mostrando " + (inicioIdx + 1) + " a " + Math.min(inicioIdx + ITEMS_POR_PAGINA, totalItems) + " de " + totalItems + " equipos"}
            </span>
            <div className="catalogo-paginacion-botones">
              <button type="button" className="catalogo-pag-btn" disabled={paginaValida <= 1} onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}>‹</button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button key={num} type="button" className={"catalogo-pag-btn " + (num === paginaValida ? "is-active" : "")} onClick={() => setPaginaActual(num)}>{num}</button>
              ))}
              <button type="button" className="catalogo-pag-btn" disabled={paginaValida >= totalPaginas} onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}>›</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
