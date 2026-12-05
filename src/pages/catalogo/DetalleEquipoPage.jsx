import React from 'react';
import { useParams, Link, useNavigate, Navigate } from 'react-router-dom';
import { useAlmacen } from '../../context/AlmacenContext';
import { Badge } from '../../shared/ui';

export default function DetalleEquipoPage() {
  const { equipoId } = useParams();
  const navigate = useNavigate();
  const { equipos, unidades, usuarioActual } = useAlmacen();

  const equipo = equipos.find((e) => e.id === equipoId);
  if (!equipo) return <Navigate to="/404" replace />;

  const susUnidades = unidades.filter((u) => u.equipoId === equipo.id && u.estado !== 'baja');
  const libres = susUnidades.filter((u) => u.estado === 'disponible').length;
  const tieneDeuda = Number(usuarioActual?.deuda || 0) > 0;
  const img = (equipo.imagenUrl || '').replace(/^\/public/, '');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ fontSize: '0.85rem', color: 'var(--color-texto-secundario)' }}>
        <Link to="/catalogo" style={{ color: 'var(--color-primario)', textDecoration: 'none' }}>Catálogo</Link>
        {' / '}<span>{equipo.categoria}</span>
        {' / '}<strong>{equipo.nombre}</strong>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '28px', alignItems: 'start' }} className="grid-dos-columnas">
        <section style={{ backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <div style={{ width: '240px', height: '240px', backgroundColor: '#EEF2F3', borderRadius: 'var(--radio)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {img ? <img src={img} alt={equipo.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>foto 1:1</span>}
            </div>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <h1 style={{ fontSize: '1.75rem', marginBottom: '6px' }}>{equipo.nombre}</h1>
              <p style={{ color: 'var(--color-texto-secundario)', marginBottom: '12px' }}>
                {equipo.marca} · {equipo.modelo} · {equipo.categoria}
              </p>
              <p style={{ marginBottom: '16px' }}>{equipo.descripcion}</p>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-texto-secundario)', marginBottom: '8px' }}>ACCESORIOS INCLUIDOS</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {(equipo.accesorios || []).map((acc) => (
                    <span key={acc} style={{ padding: '4px 10px', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', fontSize: '0.84rem', backgroundColor: 'var(--color-fondo)' }}>
                      {acc}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'var(--color-fondo)', borderRadius: 'var(--radio)', fontSize: '0.88rem' }}>
                <strong>Condiciones del préstamo:</strong> Hasta {equipo.condiciones?.diasMaximos || 3} días calendario ·{' '}
                {equipo.condiciones?.requiereDocente ? 'requiere autorización del docente' : 'no requiere autorización adicional'} ·{' '}
                {equipo.condiciones?.renovable ? 'admite renovación' : 'sin renovación'} · penalidad de S/ {Number(equipo.condiciones?.penalidadDia || 10).toFixed(2)} por día de retraso.
              </div>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1rem', marginBottom: '12px' }}>UNIDADES DE ESTE EQUIPO</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
              {susUnidades.map((u) => (
                <div key={u.codigo} style={{ padding: '12px', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span className="codigo-mono" style={{ fontWeight: 600 }}>{u.codigo}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-texto-secundario)' }}>{u.ubicacion}</span>
                  <div><Badge variante={u.estado}>{u.estado}</Badge></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside style={{ backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-texto-secundario)' }}>DISPONIBILIDAD</div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: libres > 0 ? 'var(--color-exito)' : 'var(--color-vencido)' }}>
              {libres} de {susUnidades.length}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-texto-secundario)' }}>unidades libres hoy</div>
          </div>

          {tieneDeuda && (
            <div style={{ padding: '10px', backgroundColor: 'var(--color-vencido-suave)', color: 'var(--color-vencido)', borderRadius: 'var(--radio)', fontSize: '0.85rem' }}>
              Tienes una deuda pendiente de S/ {Number(usuarioActual.deuda).toFixed(2)}. Regularízala para solicitar equipos.
            </div>
          )}

          {!usuarioActual ? (
            <>
              <button type="button" className="btn btn-primario" onClick={() => navigate('/login?next=' + encodeURIComponent('/solicitar/' + equipo.id))}>
                Solicitar préstamo
              </button>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-texto-secundario)' }}>
                Necesitas iniciar sesión para solicitar.
              </span>
            </>
          ) : usuarioActual.rol === 'encargado' ? (
            <Link to={'/encargado/inventario/' + equipo.id} className="btn btn-primario">
              Gestionar en inventario
            </Link>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primario"
                disabled={libres === 0 || tieneDeuda}
                onClick={() => navigate('/solicitar/' + equipo.id)}
              >
                Solicitar préstamo
              </button>
              <Link to={'/calendario/' + equipo.id} className="btn btn-secundario">
                Ver calendario de ocupación
              </Link>
            </>
          )}

          <p style={{ fontSize: '0.8rem', color: 'var(--color-texto-secundario)', borderTop: '1px solid var(--color-borde)', paddingTop: '12px' }}>
            Recojo en Almacén H-102 · lunes a viernes de 08:00 a 19:00.
          </p>
        </aside>
      </div>
    </div>
  );
}
