// src/shared/ui/index.jsx
import React from 'react';

// 1. Badge (Color + Texto obligatorio)
export function Badge({ variante = 'info', children }) {
  const estilos = {
    disponible: { bg: 'var(--color-exito-suave)', color: 'var(--color-exito)' },
    aprobada: { bg: 'var(--color-exito-suave)', color: 'var(--color-exito)' },
    devuelta: { bg: 'var(--color-exito-suave)', color: 'var(--color-exito)' },
    pendiente: { bg: 'var(--color-advertencia-suave)', color: 'var(--color-advertencia)' },
    enviada: { bg: 'var(--color-advertencia-suave)', color: 'var(--color-advertencia)' },
    mantenimiento: { bg: 'var(--color-advertencia-suave)', color: 'var(--color-advertencia)' },
    vencido: { bg: 'var(--color-vencido-suave)', color: 'var(--color-vencido)' },
    rechazada: { bg: 'var(--color-vencido-suave)', color: 'var(--color-vencido)' },
    baja: { bg: 'var(--color-vencido-suave)', color: 'var(--color-vencido)' },
    info: { bg: 'var(--color-info-suave)', color: 'var(--color-info)' },
    prestada: { bg: 'var(--color-info-suave)', color: 'var(--color-info)' },
    entregada: { bg: 'var(--color-info-suave)', color: 'var(--color-info)' },
    confirmada: { bg: 'var(--color-exito-suave)', color: 'var(--color-exito)' },
    completada: { bg: 'var(--color-info-suave)', color: 'var(--color-info)' },
    lista_espera: { bg: 'var(--color-advertencia-suave)', color: 'var(--color-advertencia)' },
    cancelada: { bg: 'var(--color-vencido-suave)', color: 'var(--color-vencido)' },
    retirada: { bg: 'var(--color-vencido-suave)', color: 'var(--color-vencido)' },
  };

  const actual = estilos[variante] || estilos.info;

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: 'var(--radio)',
        backgroundColor: actual.bg,
        color: actual.color,
        fontWeight: 600,
        fontSize: '0.82rem',
        textTransform: 'uppercase',
        letterSpacing: '0.02em',
      }}
    >
      {children}
    </span>
  );
}

// 2. Campo de Formulario (Muestra error junto al campo)
export function Campo({ label, error, obligatorio, children, htmlFor }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
      {label && (
        <label htmlFor={htmlFor} style={{ fontWeight: 600, fontSize: '0.92rem' }}>
          {label} {obligatorio && <span style={{ color: 'var(--color-vencido)' }}>*</span>}
        </label>
      )}
      {children}
      {error && (
        <span style={{ color: 'var(--color-vencido)', fontSize: '0.84rem', fontWeight: 500 }}>
          {error}
        </span>
      )}
    </div>
  );
}

// 3. Modal (Único elemento con sombra permitida)
export function Modal({ abierto, titulo, onCerrar, children, pie }) {
  if (!abierto) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(18, 33, 31, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000,
      }}
      onClick={onCerrar}
    >
      <div
        style={{
          backgroundColor: 'var(--color-superficie)',
          borderRadius: 'var(--radio)',
          border: '1px solid var(--color-borde)',
          boxShadow: 'var(--sombra-modal)',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--color-borde)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{titulo}</h3>
          <button
            type="button"
            onClick={onCerrar}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer',
              color: 'var(--color-texto-secundario)',
            }}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>
        <div style={{ padding: '20px', overflowY: 'auto' }}>{children}</div>
        {pie && (
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid var(--color-borde)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              backgroundColor: 'var(--color-fondo)',
            }}
          >
            {pie}
          </div>
        )}
      </div>
    </div>
  );
}

// 4. EstadoVacío (Para toda vista o tabla sin registros)
export function EstadoVacio({ titulo = 'Sin registros', descripcion, accion }) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        backgroundColor: 'var(--color-superficie)',
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio)',
      }}
    >
      <h4 style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'var(--color-texto-principal)' }}>
        {titulo}
      </h4>
      {descripcion && (
        <p style={{ color: 'var(--color-texto-secundario)', marginBottom: '16px' }}>{descripcion}</p>
      )}
      {accion}
    </div>
  );
}

// 5. Tabla Genérica (Cabecera fija + EstadoVacio integrado)
export function Tabla({ columnas, datos, renderFila, mensajeVacio = 'No se encontraron datos.' }) {
  if (!datos || datos.length === 0) {
    return <EstadoVacio titulo={mensajeVacio} />;
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla-base">
        <thead>
          <tr>
            {columnas.map((col, i) => (
              <th key={i}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>{datos.map((item, idx) => renderFila(item, idx))}</tbody>
      </table>
    </div>
  );
}