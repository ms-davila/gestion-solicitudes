import React from 'react';

export default function FiltrosCatalogo({
  categorias,
  conteoPorCategoria,
  draftCategorias,
  onToggleCategoria,
  draftDispo,
  onChangeDispo,
  draftDurac,
  onChangeDurac,
  onAplicar,
  onLimpiar,
}) {
  return (
    <aside className="catalogo-filtros">
      <div className="catalogo-filtros-titulo">Filtros avanzados</div>

      <div className="catalogo-filtro-grupo">
        <span className="catalogo-filtro-etiqueta">CATEGORÍA</span>
        {categorias.map((cat) => (
          <label key={cat.id} className="catalogo-opcion" htmlFor={'cat-' + cat.id}>
            <span className="catalogo-opcion-izq">
              <input
                type="checkbox"
                id={'cat-' + cat.id}
                checked={draftCategorias.includes(cat.valor)}
                onChange={() => onToggleCategoria(cat.valor)}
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
            <input type="radio" id="dispo-libres" name="dispo" checked={draftDispo === 'UniLibres'} onChange={() => onChangeDispo('UniLibres')} />
            <span>Con unidades libres</span>
          </span>
        </label>
        <label className="catalogo-opcion" htmlFor="dispo-todos">
          <span className="catalogo-opcion-izq">
            <input type="radio" id="dispo-todos" name="dispo" checked={draftDispo === 'todos'} onChange={() => onChangeDispo('todos')} />
            <span>Todos los equipos</span>
          </span>
        </label>
      </div>

      <div className="catalogo-filtro-grupo">
        <span className="catalogo-filtro-etiqueta">DURACIÓN MÁXIMA</span>
        <label className="catalogo-opcion" htmlFor="durac-7">
          <span className="catalogo-opcion-izq">
            <input type="radio" id="durac-7" name="durac" checked={draftDurac === '7'} onChange={() => onChangeDurac('7')} />
            <span>Hasta 7 días</span>
          </span>
        </label>
        <label className="catalogo-opcion" htmlFor="durac-15">
          <span className="catalogo-opcion-izq">
            <input type="radio" id="durac-15" name="durac" checked={draftDurac === '15'} onChange={() => onChangeDurac('15')} />
            <span>Hasta 15 días</span>
          </span>
        </label>
        <label className="catalogo-opcion" htmlFor="durac-99">
          <span className="catalogo-opcion-izq">
            <input type="radio" id="durac-99" name="durac" checked={draftDurac === '99'} onChange={() => onChangeDurac('99')} />
            <span>Sin límite</span>
          </span>
        </label>
      </div>

      <div className="catalogo-filtros-acciones">
        <button type="button" className="btn btn-primario" onClick={onAplicar}>Aplicar filtros</button>
        <button type="button" className="btn btn-secundario" onClick={onLimpiar}>Limpiar todo</button>
      </div>
    </aside>
  );
}
