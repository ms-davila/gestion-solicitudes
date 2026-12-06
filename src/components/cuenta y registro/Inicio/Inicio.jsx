import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAlmacen } from '../../../context/AlmacenContext';
import imgAlmacen from '../../../assets/Almacen.png';
import imgFondo from '../../../assets/Fondop.png'

export default function Inicio() {
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();
  const { equipos, unidades } = useAlmacen();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const destacados = useMemo(() => {
    return equipos.slice(0, 4).map((eq) => {
      const susUnidades = unidades.filter((u) => u.equipoId === eq.id && u.estado !== 'baja');
      const libres = susUnidades.filter((u) => u.estado === 'disponible').length;
      return {
        ...eq,
        libres,
        total: susUnidades.length,
        imagen: (eq.imagenUrl || '').replace(/^\/public/, ''),
      };
    });
  }, [equipos, unidades]);

  const handleBuscar = (e) => {
    e.preventDefault();
    const q = busqueda.trim();
    navigate(q ? '/catalogo?q=' + encodeURIComponent(q) : '/catalogo');
  };

  return (
    <>
      <section
        className="hero hero-inicio"
        style={{
          borderRadius: '4px',
          border: '1px solid var(--border)',
          borderLeft: '4px solid var(--accent)',
          marginBottom: '28px',
          backgroundImage: `linear-gradient(rgba(255,255,255,0.72), rgba(255,255,255,0.72)), url(${imgFondo})`
        }}
      >
        <div className="hero-texto">
          <span style={{ display: 'inline-block', padding: '4px 10px', marginBottom: '12px', backgroundColor: 'var(--accent)', color: 'var(--text)', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Almacén H-102 · Facultad de Ingeniería
          </span>
          <h1>Reserva el equipo del laboratorio antes de tu práctica</h1>
          <p className="texto-ayuda" style={{ fontSize: '0.98rem', color: 'var(--text)' }}>
            Busca por equipo o categoría, revisa cuántas unidades hay libres en tiempo real y solicita tu préstamo en línea.
          </p>
          <form className="fila-buscar" onSubmit={handleBuscar}>
            <input
              className="campo"
              type="text"
              placeholder="Busca un equipo: «osciloscopio», «cámara» o «robótica»"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button type="submit" className="boton boton-primario">Buscar</button>
          </form>
        </div>
        <img className="foto-hero" src={imgAlmacen} alt="Almacén de equipos" />
      </section>

      <main className="ancho">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2>Equipos destacados</h2>
          <Link to="/catalogo" style={{ fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
            Ver todo el catálogo →
          </Link>
        </div>

        <div className="lista-equipos">
          {destacados.map((equipo) => (
            <article
              key={equipo.id}
              onClick={() => navigate('/catalogo/' + equipo.id)}
              style={{ cursor: 'pointer', transition: 'border-color 0.15s ease' }}
            >
              <img className="foto-equipo" src={equipo.imagen} alt={equipo.nombre} />
              <p className="nombre-equipo">{equipo.nombre}</p>
              <p className="marca-equipo">{equipo.marca} · {equipo.categoria}</p>
              <span className={equipo.libres === 0 ? 'libres libres-cero codigo' : 'libres codigo'}>
                {equipo.libres} / {equipo.total} libres
              </span>
            </article>
          ))}
        </div>

        <div id="reglas" className="lista-pasos">
          <span id="ayuda" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} />
          <article style={{ borderTop: '3px solid var(--primary)' }}>
            <p><span className="numero-paso codigo">01</span> <b>Solicita con anticipación</b></p>
            <p className="texto-ayuda" style={{ marginBottom: 0, marginTop: '6px' }}>
              El encargado responde en un máximo de 24 horas hábiles.
            </p>
          </article>
          <article style={{ borderTop: '3px solid var(--accent)' }}>
            <p><span className="numero-paso codigo">02</span> <b>Recoge con tu carné</b></p>
            <p className="texto-ayuda" style={{ marginBottom: 0, marginTop: '6px' }}>
              Verifica los accesorios en la entrega y firma la constancia.
            </p>
          </article>
          <article style={{ borderTop: '3px solid var(--danger)' }}>
            <p><span className="numero-paso codigo">03</span> <b>Devuelve a tiempo</b></p>
            <p className="texto-ayuda" style={{ marginBottom: 0, marginTop: '6px' }}>
              Cada día de retraso genera penalidad y bloquea nuevos préstamos.
            </p>
          </article>
        </div>
      </main>
    </>
  );
}