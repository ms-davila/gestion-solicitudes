// src/pages/hu4/ConstanciaPage.jsx
import React from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { useAlmacen } from '../../context/AlmacenContext';

export function ConstanciaPage() {
  const { id } = useParams();
  const { usuarioActual, solicitudes, equipos, usuarios } = useAlmacen();

  const prestamo = solicitudes.find((s) => String(s.id) === String(id) || s.codigoPrestamo === id);
  if (!prestamo || !prestamo.entrega) {
    return <Navigate to="/404" replace />;
  }

  // Control de propiedad: el estudiante solo puede ver sus propias constancias
  if (usuarioActual.rol === 'estudiante' && String(prestamo.estudianteId) !== String(usuarioActual.id)) {
    return <Navigate to="/403" replace />;
  }

  const equipo = equipos.find((e) => e.id === prestamo.equipoId);
  const estudiante = usuarios.find((u) => u.id === prestamo.estudianteId);

  return (
    <div className="contenedor-principal" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Link
          to={usuarioActual.rol === 'encargado' ? '/encargado/prestamos' : '/mis-solicitudes'}
          className="btn btn-secundario"
        >
          ← Volver
        </Link>
        <button type="button" onClick={() => window.print()} className="btn btn-primario">
          Imprimir constancia
        </button>
      </div>

      <div style={{ backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--color-primario)', paddingBottom: '16px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.4rem', color: 'var(--color-primario)' }}>Constancia de Entrega de Equipo</h1>
            <p style={{ color: 'var(--color-texto-secundario)' }}>Laboratorio de Ingeniería · Universidad de Lima</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="codigo-mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primario)' }}>
              {prestamo.codigoPrestamo}
            </span>
            <p className="codigo-mono" style={{ fontSize: '0.85rem' }}>Fecha entrega: {prestamo.entrega.fecha}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div>
            <strong>Estudiante:</strong>
            <p>{estudiante?.nombre} ({estudiante?.codigo})</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-texto-secundario)' }}>{estudiante?.correo}</p>
          </div>
          <div>
            <strong>Equipo y Unidad Asignada:</strong>
            <p>{equipo?.nombre} ({equipo?.marca} {equipo?.modelo})</p>
            <p className="codigo-mono">Inventario: {prestamo.unidadCodigo}</p>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <strong>Periodo autorizado:</strong>
          <p className="codigo-mono">Del {prestamo.fechaInicio} al {prestamo.fechaFin}</p>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <strong>Accesorios entregados:</strong>
          <ul style={{ paddingLeft: '20px', marginTop: '6px' }}>
            {(prestamo.entrega.accesoriosEntregados || []).map((acc, idx) => (
              <li key={idx}>{acc}</li>
            ))}
          </ul>
        </div>

        <div>
          <strong>Observaciones del estado inicial:</strong>
          <p style={{ marginTop: '4px', padding: '12px', backgroundColor: 'var(--color-fondo)', borderRadius: 'var(--radio)' }}>
            {prestamo.entrega.observaciones}
          </p>
        </div>
      </div>
    </div>
  );
}