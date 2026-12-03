// Componente auxiliar reutilizable en src/pages/hu7/GraficoBarrasCSS.jsx
import React from 'react';

export function GraficoBarrasCSS({ titulo, datos = [] }) {
  // datos: [{ etiqueta: 'Ing. Sistemas', valor: 24 }]
  const maxValor = Math.max(...datos.map((d) => d.valor), 1);

  return (
    <div style={{ backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', padding: '20px' }}>
      <h3 style={{ marginBottom: '16px', fontSize: '1.05rem' }}>{titulo}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {datos.map((item) => {
          const porcentaje = Math.round((item.valor / maxValor) * 100);
          return (
            <div key={item.etiqueta}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '4px' }}>
                <span>{item.etiqueta}</span>
                <strong className="codigo-mono">{item.valor}</strong>
              </div>
              <div style={{ width: '100%', height: '14px', backgroundColor: 'var(--color-fondo)', borderRadius: 'var(--radio)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${porcentaje}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-primario)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}