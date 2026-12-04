import React from 'react';

export default function TarjetaEquipo({ prod, onClick }) {
  const pct = prod.existente > 0 ? Math.round((prod.disponible / prod.existente) * 100) : 0;
  const colorStock =
    prod.disponible === 0 ? 'var(--danger)' : prod.disponible === 1 ? 'var(--warning)' : 'var(--success)';

  return (
    <article className="catalogo-card" onClick={onClick}>
      <div className="catalogo-card-media">
        {prod.foto ? <img src={prod.foto} alt={prod.nombre} /> : <span>foto 4:3</span>}
        <span className="catalogo-card-badge-float">{prod.categoria}</span>
        {prod.disponible === 1 && <span className="catalogo-card-alerta-stock">Última unidad</span>}
      </div>

      <div className="catalogo-card-body">
        <span className="catalogo-card-codigo">{prod.id} · Máx. {prod.diasMaximos} d</span>
        <h3 className="catalogo-card-titulo">{prod.nombre}</h3>
        <p className="catalogo-card-marca">{prod.marca} · {prod.modelo}</p>

        <div className="catalogo-card-barra-fondo" aria-hidden="true">
          <div className="catalogo-card-barra-relleno" style={{ width: pct + '%', backgroundColor: colorStock }} />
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
}
