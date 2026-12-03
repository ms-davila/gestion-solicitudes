// src/shared/CalendarioOcupacion.jsx
import React, { useState } from 'react';

export function CalendarioOcupacion({
  ocupaciones = [], // [{ fechaInicio: 'YYYY-MM-DD', fechaFin: 'YYYY-MM-DD', tipo: 'prestada' | 'reservada' }]
  fechaInicioSel,
  fechaFinSel,
  onSeleccionarRango,
  soloLectura = false,
}) {
  const [mesActual, setMesActual] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  });

  const year = mesActual.getFullYear();
  const month = mesActual.getMonth();
  const diasEnMes = new Date(year, month + 1, 0).getDate();
  const primerDiaSemana = new Date(year, month, 1).getDay(); // 0 Dom - 6 Sab

  const formatearISO = (dia) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(dia).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const obtenerEstadoDia = (fechaISO) => {
    const match = ocupaciones.find(
      (o) => fechaISO >= o.fechaInicio && fechaISO <= o.fechaFin
    );
    return match ? match.tipo : 'libre';
  };

  const manejarClickDia = (fechaISO, estado) => {
    if (soloLectura || estado !== 'libre' || !onSeleccionarRango) return;

    if (!fechaInicioSel || (fechaInicioSel && fechaFinSel)) {
      onSeleccionarRango(fechaISO, null);
    } else if (fechaISO < fechaInicioSel) {
      onSeleccionarRango(fechaISO, fechaInicioSel);
    } else {
      onSeleccionarRango(fechaInicioSel, fechaISO);
    }
  };

  const nombresMes = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  return (
    <div
      style={{
        backgroundColor: 'var(--color-superficie)',
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio)',
        padding: '16px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <button
          type="button"
          className="btn btn-secundario"
          onClick={() => setMesActual(new Date(year, month - 1, 1))}
        >
          ← Anterior
        </button>
        <strong>{nombresMes[month]} {year}</strong>
        <button
          type="button"
          className="btn btn-secundario"
          onClick={() => setMesActual(new Date(year, month + 1, 1))}
        >
          Siguiente →
        </button>
      </div>

      {/* Leyenda */}
      <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', marginBottom: '12px', flexWrap: 'wrap' }}>
        <span><strong style={{ color: 'var(--color-exito)' }}>■</strong> Libre</span>
        <span><strong style={{ color: 'var(--color-advertencia)' }}>■</strong> Reservado</span>
        <span><strong style={{ color: 'var(--color-primario)' }}>■</strong> Prestado</span>
        {!soloLectura && <span><strong style={{ color: 'var(--color-acento)' }}>■</strong> Selección</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center' }}>
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
          <div key={d} style={{ fontWeight: 700, fontSize: '0.82rem', padding: '6px 0', color: 'var(--color-texto-secundario)' }}>
            {d}
          </div>
        ))}

        {Array.from({ length: primerDiaSemana }).map((_, idx) => (
          <div key={`vacio-${idx}`} />
        ))}

        {Array.from({ length: diasEnMes }).map((_, idx) => {
          const dia = idx + 1;
          const fechaISO = formatearISO(dia);
          const estado = obtenerEstadoDia(fechaISO);
          const seleccionado =
            fechaInicioSel &&
            ((fechaFinSel && fechaISO >= fechaInicioSel && fechaISO <= fechaFinSel) ||
              fechaISO === fechaInicioSel);

          let bg = 'var(--color-exito-suave)';
          let color = 'var(--color-texto-principal)';
          if (estado === 'prestada') {
            bg = 'var(--color-primario-suave)';
            color = 'var(--color-primario-oscuro)';
          } else if (estado === 'reservada') {
            bg = 'var(--color-advertencia-suave)';
            color = 'var(--color-advertencia)';
          }
          if (seleccionado) {
            bg = 'var(--color-acento)';
            color = 'var(--color-texto-principal)';
          }

          return (
            <button
              key={fechaISO}
              type="button"
              disabled={soloLectura || estado !== 'libre'}
              onClick={() => manejarClickDia(fechaISO, estado)}
              style={{
                minHeight: '40px',
                border: '1px solid var(--color-borde)',
                borderRadius: 'var(--radio)',
                backgroundColor: bg,
                color,
                fontFamily: 'var(--fuente-mono)',
                fontWeight: seleccionado ? 700 : 500,
                cursor: soloLectura || estado !== 'libre' ? 'default' : 'pointer',
              }}
            >
              {dia}
            </button>
          );
        })}
      </div>
    </div>
  );
}