import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAlmacen } from '../../context/AlmacenContext';
import './Layouts.css';

function obtenerIniciales(nombre = '') {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'US';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function FooterInstitucional({ modoEncargado = false, ultimaSincronizacion }) {
  return (
    <footer className="layout-footer">
      <div>
        {modoEncargado
          ? 'Almacén de Equipos · Panel del encargado · Almacén H-102'
          : 'Almacén de Equipos · Facultad de Ingeniería · Universidad de Lima'}
      </div>
      <div className="layout-footer-links">
        {modoEncargado ? (
          <>
            <a href="#manual" onClick={(e) => e.preventDefault()}>Manual del encargado</a>
            <span>Soporte: sistemas@ulima.edu.pe</span>
            <span className="codigo-mono">
              Última sincronización: {ultimaSincronizacion || new Date().toLocaleTimeString()}
            </span>
          </>
        ) : (
          <>
            <a href="#reglamento" onClick={(e) => e.preventDefault()}>Reglamento de préstamo</a>
            <span>almacen.equipos@ulima.edu.pe</span>
            <span>Anexo 3120</span>
          </>
        )}
      </div>
    </footer>
  );
}

export function LayoutPublico() {
  return (
    <div className="layout-shell">
      <header className="layout-header">
        <Link to="/" className="layout-marca">
          <span className="layout-logo-cuadro" aria-hidden="true" />
          <span>Almacén de Equipos</span>
        </Link>

        <nav className="layout-nav-top" aria-label="Navegación pública">
          <NavLink to="/" end className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Inicio
          </NavLink>
          <NavLink to="/catalogo" className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Catálogo
          </NavLink>
          <Link to="/#reglas" className="layout-nav-link">Reglas del préstamo</Link>
          <Link to="/#ayuda" className="layout-nav-link">Ayuda</Link>
        </nav>

        <div className="layout-acciones-derecha">
          <Link to="/login" className="btn btn-secundario">Iniciar sesión</Link>
          <Link to="/crear-cuenta" className="btn btn-primario">Crear cuenta</Link>
        </div>
      </header>

      <main className="layout-main">
        <Outlet />
      </main>

      <FooterInstitucional />
    </div>
  );
}

export function LayoutEstudiante({ usuario, onCerrarSesion }) {
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();

  const manejarBuscar = (e) => {
    e.preventDefault();
    const q = busqueda.trim();
    navigate(q ? '/catalogo?q=' + encodeURIComponent(q) : '/catalogo');
  };

  const manejarSalir = () => {
    onCerrarSesion();
    navigate('/');
  };

  return (
    <div className="layout-shell">
      <header className="layout-header">
        <Link to="/catalogo" className="layout-marca">
          <span className="layout-logo-cuadro" aria-hidden="true" />
          <span>Almacén de Equipos</span>
        </Link>

        <nav className="layout-nav-top" aria-label="Navegación del estudiante">
          <NavLink to="/catalogo" className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Catálogo
          </NavLink>
          <NavLink to="/mis-solicitudes" className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Mis solicitudes
          </NavLink>
          <NavLink to="/mis-reservas" className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Mis reservas
          </NavLink>
          <NavLink to="/calendario" className={({ isActive }) => 'layout-nav-link ' + (isActive ? 'is-active' : '')}>
            Calendario
          </NavLink>
        </nav>

        <form onSubmit={manejarBuscar} className="layout-buscador" role="search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar equipo o código de inventario"
            aria-label="Buscar equipo o código de inventario"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </form>

        <div className="layout-acciones-derecha">
          <span style={{ fontWeight: 500 }}>{usuario?.nombre || 'Estudiante'}</span>
          <Link to="/mi-cuenta" className="layout-avatar" title="Mi cuenta">
            {obtenerIniciales(usuario?.nombre)}
          </Link>
          <button type="button" onClick={manejarSalir} className="layout-salir">
            Salir
          </button>
        </div>
      </header>

      <main className="layout-main">
        <Outlet />
      </main>

      <FooterInstitucional />
    </div>
  );
}

export function LayoutEncargado({ usuario, contadores = {}, ultimaSincronizacion, onCerrarSesion }) {
  const [busqueda, setBusqueda] = useState('');
  const { unidades = [], usuarios = [], solicitudes = [] } = useAlmacen();
  const navigate = useNavigate();
  const location = useLocation();

  const totalEstudiantes = usuarios.filter((u) => u.rol === 'estudiante').length;
  const totalReservas = solicitudes.filter((s) => s.esReservaTabla).length;

  const manejarBuscar = (e) => {
    e.preventDefault();
    const codigo = busqueda.trim().toUpperCase();
    if (!codigo) return;
    if (codigo.startsWith('PRE-')) {
      navigate('/encargado/devoluciones?prestamo=' + encodeURIComponent(codigo));
    } else {
      navigate('/encargado/inventario?q=' + encodeURIComponent(codigo));
    }
  };

  const manejarSalir = () => {
    onCerrarSesion();
    navigate('/login');
  };

  const esFiltroVencidos = location.pathname === '/encargado/prestamos' && location.search.includes('vencidos');

  const seccionesSidebar = [
    {
      titulo: 'OPERACIÓN',
      enlaces: [
        { to: '/encargado/inventario', label: 'Inventario', badge: unidades.length },
        { to: '/encargado/solicitudes', label: 'Solicitudes', badge: contadores.pendientes },
        {
          to: '/encargado/prestamos',
          label: 'Préstamos vigentes',
          badge: contadores.vigentes,
          activoCustom: location.pathname === '/encargado/prestamos' && !esFiltroVencidos,
        },
        {
          to: '/encargado/prestamos?filtro=vencidos',
          label: 'Vencidos',
          badge: contadores.vencidos,
          alerta: true,
          activoCustom: esFiltroVencidos,
        },
        { to: '/encargado/devoluciones', label: 'Devoluciones', textoBadge: '—' },
      ],
    },
    {
      titulo: 'COMPLEMENTARIOS',
      enlaces: [
        { to: '/encargado/reservas', label: 'Reservas', badge: totalReservas },
        { to: '/encargado/lista-espera', label: 'Lista de espera', badge: contadores.listaEspera },
        { to: '/encargado/tablero', label: 'Tablero' },
        { to: '/encargado/ranking', label: 'Ranking' },
        { to: '/encargado/usuarios', label: 'Usuarios', badge: totalEstudiantes },
      ],
    },
  ];

  return (
    <div className="layout-shell">
      <header className="layout-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/encargado/inventario" className="layout-marca">
            <span className="layout-logo-cuadro layout-logo-cuadro--encargado" aria-hidden="true" />
            <span>Almacén de Equipos</span>
          </Link>
          <span className="layout-badge-panel">Panel del encargado</span>
        </div>

        <form onSubmit={manejarBuscar} className="layout-buscador" role="search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar por código: INV-OSC-0042 o PRE-2026-0318"
            aria-label="Buscar por código de inventario o préstamo"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </form>

        <div className="layout-acciones-derecha">
          <Link to="/encargado/solicitudes" className="layout-pendientes">
            <span>Solicitudes pendientes</span>
            <span className="layout-pendientes-num">{contadores.pendientes ?? 0}</span>
          </Link>

          <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--color-primario-oscuro)' }}>
            {usuario?.nombre || 'Encargado'} · H-102
          </span>

          <span className="layout-avatar layout-avatar--encargado" title={usuario?.nombre}>
            {obtenerIniciales(usuario?.nombre)}
          </span>

          <button type="button" onClick={manejarSalir} className="layout-salir">
            Salir
          </button>
        </div>
      </header>

      <div className="layout-encargado-cuerpo">
        <aside className="layout-sidebar" aria-label="Menú del encargado">
          {seccionesSidebar.map((sec) => (
            <div key={sec.titulo}>
              <div className="layout-sidebar-grupo-titulo">{sec.titulo}</div>
              <div className="layout-sidebar-lista">
                {sec.enlaces.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    className={({ isActive }) => {
                      const activo = item.activoCustom !== undefined ? item.activoCustom : isActive;
                      return 'layout-sidebar-link ' + (activo ? 'is-active' : '');
                    }}
                  >
                    <span>{item.label}</span>
                    {item.textoBadge ? (
                      <span className="layout-sidebar-contador">{item.textoBadge}</span>
                    ) : typeof item.badge === 'number' ? (
                      <span
                        className={
                          'layout-sidebar-contador ' +
                          (item.alerta && item.badge > 0 ? 'layout-sidebar-contador--vencido' : '')
                        }
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </aside>

        <main className="layout-main">
          <Outlet />
        </main>
      </div>

      <FooterInstitucional modoEncargado ultimaSincronizacion={ultimaSincronizacion} />
    </div>
  );
}
