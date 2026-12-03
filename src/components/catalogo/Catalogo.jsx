import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { EstadoVacio } from "../../shared/ui";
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

  const [filtrosAplicados, setFiltrosAplicados] = useState({
    categorias: [],
    dispo: "todos",
    durac: "99",
    activo: false
  });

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
        const disponibles = susUnidades.filter((u) => u.estado === "disponible").length;
        return {
          ...eq,
          foto: (eq.imagenUrl || "").replace(/^\/public/, ""),
          disponible: disponibles,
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
      conteos[cat.valor] = productosAlmacen.filter((prod) =>
        coincideCategoria(prod.categoria, cat.valor)
      ).length;
    });
    return conteos;
  }, [productosAlmacen]);

  const handleToggleCategoria = (valor) => {
    setDraftCategorias((prev) =>
      prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
    );
  };

  const handleAplicarFiltros = (e) => {
    if (e) e.preventDefault();
    setTabCategoria("todas");
    setFiltrosAplicados({
      categorias: [...draftCategorias],
      dispo: draftDispo,
      durac: draftDurac,
      activo: true
    });
    setPaginaActual(1);
  };

  const handleLimpiarTodo = () => {
    setTabCategoria("todas");
    setDraftCategorias([]);
    setDraftDispo("todos");
    setDraftDurac("99");
    setFiltrosAplicados({ categorias: [], dispo: "todos", durac: "99", activo: false });
    setBusqueda("");
    setPaginaActual(1);
  };

  const seleccionarTabRapido = (valor) => {
    setTabCategoria(valor);
    if (valor === "todas") {
      setDraftCategorias([]);
      setFiltrosAplicados((prev) => ({ ...prev, categorias: [] }));
    } else {
      setDraftCategorias([valor]);
      setFiltrosAplicados((prev) => ({ ...prev, categorias: [valor], activo: true }));
    }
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
        if (filtrosAplicados.durac !== "99") {
          const max = Number(filtrosAplicados.durac);
          if (prod.diasMaximos > max) return false;
        }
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
  const libresCount = productosFiltrados.filter((p) => p.disponible > 0).length;

  return (
    <div className="catalogo-page">
      <div className="catalogo-cabecera">
        <div>
          <h1>Catálogo de equipos</h1>
          <p className="catalogo-subtitulo">
            {libresCount} de {totalItems} equipos con unidades disponibles para préstamo · Almacén H-102
          </p>
        </div>

        <div className="catalogo-herramientas">
          <input
            type="search"
            className="catalogo-select"
            style={{ width: "240px", cursor: "text", fontFamily: "var(--font-codigo)", fontSize: "0.84rem" }}
            placeholder="Filtrar por nombre o código..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPaginaActual(1);
            }}
          />
          <select className="catalogo-select" value={orden} onChange={(e) => setOrden(e.target.value)}>
            <option value="disponibles">Ordenar: más disponibles</option>
            <option value="nombre">Ordenar: nombre (A-Z)</option>
            <option value="categoria">Ordenar: categoría</option>
          </select>
        </div>
      </div>

      {/* Píldoras de acceso rápido */}
      <div className="catalogo-tabs" role="tablist" aria-label="Categorías rápidas">
        <button
          type="button"
          className={"catalogo-tab " + (tabCategoria === "todas" && filtrosAplicados.categorias.length === 0 ? "is-active" : "")}
          onClick={() => seleccionarTabRapido("todas")}
        >
          <span>Todos</span>
          <span className="catalogo-tab-count">{productosAlmacen.length}</span>
        </button>

        {CATEGORIAS_DEFINIDAS.filter((c) => conteoPorCategoria[c.valor] > 0).map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={"catalogo-tab " + (tabCategoria === cat.valor ? "is-active" : "")}
            onClick={() => seleccionarTabRapido(cat.valor)}
          >
            <span>{cat.label}</span>
            <span className="catalogo-tab-count">{conteoPorCategoria[cat.valor]}</span>
          </button>
        ))}
      </div>

      <div className="catalogo-layout">
        <aside className="catalogo-filtros">
          <div className="catalogo-filtros-titulo">Filtros avanzados</div>

          <div className="catalogo-filtro-grupo">
            <span className="catalogo-filtro-etiqueta">CATEGORÍA</span>
            {CATEGORIAS_DEFINIDAS.map((cat) => (
              <label key={cat.id} className="catalogo-opcion" htmlFor={"cat-" + cat.id}>
                <span className="catalogo-opcion-izq">
                  <input
                    type="checkbox"
                    id={"cat-" + cat.id}
                    checked={draftCategorias.includes(cat.valor)}
                    onChange={() => handleToggleCategoria(cat.valor)}
                  />
                  <span>{cat.label}</span>
                </span>
                <span className="catalogo-opcion-num">{conteoPorCategoria[cat.valor] ?? 0}</span>
              </label>
            ))}
          </div>

          <div className="catalogo-filtro-grupo">
            <span className="catalogo-filtro-etiqueta">DISPONIBILIDAD</span>
            <label className="catalogo-opcion" htmlFor="dispo-libres">
              <span className="catalogo-opcion-izq">
                <input type="radio" id="dispo-libres" name="dispo" checked={draftDispo === "UniLibres"} onChange={() => setDraftDispo("UniLibres")} />
                <span>Con unidades libres</span>
              </span>
            </label>
            <label className="catalogo-opcion" htmlFor="dispo-todos">
              <span className="catalogo-opcion-izq">
                <input type="radio" id="dispo-todos" name="dispo" checked={draftDispo === "todos"} onChange={() => setDraftDispo("todos")} />
                <span>Todos los equipos</span>
              </span>
            </label>
          </div>

          <div className="catalogo-filtro-grupo">
            <span className="catalogo-filtro-etiqueta">DURACIÓN MÁXIMA</span>
            <label className="catalogo-opcion" htmlFor="durac-7">
              <span className="catalogo-opcion-izq">
                <input type="radio" id="durac-7" name="durac" checked={draftDurac === "7"} onChange={() => setDraftDurac("7")} />
                <span>Hasta 7 días</span>
              </span>
            </label>
            <label className="catalogo-opcion" htmlFor="durac-15">
              <span className="catalogo-opcion-izq">
                <input type="radio" id="durac-15" name="durac" checked={draftDurac === "15"} onChange={() => setDraftDurac("15")} />
                <span>Hasta 15 días</span>
              </span>
            </label>
            <label className="catalogo-opcion" htmlFor="durac-99">
              <span className="catalogo-opcion-izq">
                <input type="radio" id="durac-99" name="durac" checked={draftDurac === "99"} onChange={() => setDraftDurac("99")} />
                <span>Sin límite</span>
              </span>
            </label>
          </div>

          <div className="catalogo-filtros-acciones">
            <button type="button" className="btn btn-primario" onClick={handleAplicarFiltros}>Aplicar filtros</button>
            <button type="button" className="btn btn-secundario" onClick={handleLimpiarTodo}>Limpiar todo</button>
          </div>
        </aside>

        <div>
          {filtrosAplicados.activo && (
            <div className="catalogo-chips">
              {filtrosAplicados.categorias.map((catVal) => {
                const catDef = CATEGORIAS_DEFINIDAS.find((c) => c.valor === catVal);
                return (
                  <span className="catalogo-chip" key={catVal}>
                    <span>{catDef ? catDef.label : catVal}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = filtrosAplicados.categorias.filter((c) => c !== catVal);
                        setDraftCategorias(next);
                        if (next.length === 0) setTabCategoria("todas");
                        setFiltrosAplicados((prev) => ({ ...prev, categorias: next }));
                      }}
                    >
                      &times;
                    </button>
                  </span>
                );
              })}

              {filtrosAplicados.dispo === "UniLibres" && (
                <span className="catalogo-chip">
                  <span>Con unidades libres</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDispo("todos");
                      setFiltrosAplicados((prev) => ({ ...prev, dispo: "todos" }));
                    }}
                  >
                    &times;
                  </button>
                </span>
              )}

              {filtrosAplicados.durac !== "99" && (
                <span className="catalogo-chip">
                  <span>Hasta {filtrosAplicados.durac} días</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDurac("99");
                      setFiltrosAplicados((prev) => ({ ...prev, durac: "99" }));
                    }}
                  >
                    &times;
                  </button>
                </span>
              )}
            </div>
          )}

          {totalItems === 0 ? (
            <EstadoVacio
              titulo="Ningún equipo coincide con estos filtros"
              descripcion="Prueba ampliando la duración máxima o limpiando los filtros seleccionados."
              accion={<button type="button" className="btn btn-primario" onClick={handleLimpiarTodo}>Ver todos los equipos</button>}
            />
          ) : (
            <div className="catalogo-grid">
              {productosEnPagina.map((prod) => {
                const pct = prod.existente > 0 ? Math.round((prod.disponible / prod.existente) * 100) : 0;
                const colorStock =
                  prod.disponible === 0 ? "var(--danger)" : prod.disponible === 1 ? "var(--warning)" : "var(--success)";

                return (
                  <article
                    key={prod.id}
                    className="catalogo-card"
                    onClick={() => navigate("/catalogo/" + prod.id)}
                  >
                    <div className="catalogo-card-media">
                      {prod.foto ? <img src={prod.foto} alt={prod.nombre} /> : <span>foto 4:3</span>}
                      <span className="catalogo-card-badge-float">{prod.categoria}</span>
                      {prod.disponible === 1 && (
                        <span className="catalogo-card-alerta-stock">Última unidad</span>
                      )}
                    </div>

                    <div className="catalogo-card-body">
                      <span className="catalogo-card-codigo">{prod.id} · Máx. {prod.diasMaximos} d</span>
                      <h3 className="catalogo-card-titulo">{prod.nombre}</h3>
                      <p className="catalogo-card-marca">{prod.marca} · {prod.modelo}</p>

                      <div className="catalogo-card-barra-fondo" aria-hidden="true">
                        <div
                          className="catalogo-card-barra-relleno"
                          style={{ width: pct + "%", backgroundColor: colorStock }}
                        />
                      </div>

                      <div className="catalogo-card-footer">
                        <span className="catalogo-card-stock" style={{ color: colorStock }}>
                          {prod.disponible} / {prod.existente} libres
                        </span>
                        <span className="catalogo-card-cta">Ver ficha →</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="catalogo-paginacion">
            <span className="catalogo-paginacion-texto">
              {totalItems === 0
                ? "Mostrando 0 de 0 equipos"
                : "Mostrando " + (inicioIdx + 1) + " a " + Math.min(inicioIdx + ITEMS_POR_PAGINA, totalItems) + " de " + totalItems + " equipos"}
            </span>
            <div className="catalogo-paginacion-botones">
              <button type="button" className="catalogo-pag-btn" disabled={paginaValida <= 1} onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}>
                ‹
              </button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  className={"catalogo-pag-btn " + (num === paginaValida ? "is-active" : "")}
                  onClick={() => setPaginaActual(num)}
                >
                  {num}
                </button>
              ))}
              <button type="button" className="catalogo-pag-btn" disabled={paginaValida >= totalPaginas} onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}>
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
