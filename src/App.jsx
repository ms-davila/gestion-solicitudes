import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AlmacenProvider, useAlmacen } from './context/AlmacenContext';
import { LayoutPublico, LayoutEstudiante, LayoutEncargado } from './shared/ui/Layouts';
import { RutaProtegida, RutaPublicaSoloVisitante } from './shared/RutaProtegida';
import './styles/cuenta y registro/cuenta y registro.css';

import InicioPage from './pages/cuenta y registro/InicioPage';
import LoginPage from './pages/cuenta y registro/LoginPage';
import CrearCuentaPage from './pages/cuenta y registro/CrearCuentaPage';
import RegistroEstudiantePage from './pages/cuenta y registro/RegistroEstudiantePage';
import RegistroEncargadoPage from './pages/cuenta y registro/RegistroEncargadoPage';
import RecuperarPage from './pages/cuenta y registro/RecuperarPage';
import MiCuentaPage from './pages/cuenta y registro/MiCuentaPage';
import Error403Page from './pages/cuenta y registro/Error403Page';
import Error404Page from './pages/cuenta y registro/Error404Page';

import InventarioPage from './pages/inventario/InventarioPage';
import EquipoFormPage from './pages/inventario/EquipoFormPage';
import DetalleInventarioPage from './pages/inventario/DetalleInventarioPage';
import CatalogoPage from './pages/catalogo/CatalogoPage';
import DetalleEquipoPage from './pages/catalogo/DetalleEquipoPage';
import SolicitarProductoPage from './pages/catalogo/SolicitarProductoPage';
import MisSolicitudesPage from './pages/catalogo/MisSolicitudesPage';

import BandejaPage from './pages/aprobacion y entrega/BandejaPage';
import EntregaPage from './pages/aprobacion y entrega/EntregaPage';
import VigentesPage from './pages/aprobacion y entrega/VigentesPage';
import { ConstanciaPage } from './pages/hu4/ConstanciaPage';

import DevolucionesPage from './pages/devoluciones/DevolucionesPage';
import UsuariosPage from './pages/devoluciones/UsuariosPage';

import CalendarioPage from './pages/reservas/CalendarioPage';
import MisReservasPage from './pages/reservas/MisReservasPage';
import ListaEsperaPage from './pages/reservas/ListaEsperaPage';
import { GraficoBarrasCSS } from './pages/hu7/GraficoBarrasCSS';
import ManualEncargado from './pages/manual/ManualEncargado';
import ReglamentoEstudiante from './pages/manual/ReglamentoEstudiante';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '32px', maxWidth: '720px', margin: '40px auto', backgroundColor: '#FFFFFF', border: '1px solid #D8E0E2', borderRadius: '4px' }}>
          <h2 style={{ color: '#B4322B', marginBottom: '12px' }}>Error al renderizar la vista</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem', color: '#12211F', background: '#F5F7F8', padding: '12px' }}>
            {this.state.error.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function TableroResumenPage() {
  const { contadores, unidades, equipos, solicitudes, usuarios } = useAlmacen();

  const porCarrera = usuarios
    .filter((u) => u.rol === 'estudiante')
    .reduce((acc, est) => {
      const cant = solicitudes.filter((s) => !s.esReservaTabla && String(s.estudianteId) === String(est.id)).length;
      const carrera = est.carrera || 'Sin carrera';
      acc[carrera] = (acc[carrera] || 0) + cant;
      return acc;
    }, {});

  const datosCarrera = Object.entries(porCarrera).map(([etiqueta, valor]) => ({ etiqueta, valor }));
  const estadoInventario = [
    { etiqueta: 'Disponibles', valor: unidades.filter((u) => u.estado === 'disponible').length },
    { etiqueta: 'Prestadas', valor: unidades.filter((u) => u.estado === 'prestada').length },
    { etiqueta: 'En mantenimiento', valor: unidades.filter((u) => u.estado === 'mantenimiento').length },
    { etiqueta: 'Dadas de baja', valor: unidades.filter((u) => u.estado === 'baja').length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1>Tablero del Almacén</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ padding: '20px', backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderTop: '3px solid var(--color-primario)', borderRadius: 'var(--radio)' }}>
          <span style={{ color: 'var(--color-texto-secundario)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>Préstamos vigentes</span>
          <h2 style={{ fontSize: '2rem', color: 'var(--color-primario)' }}>{contadores.vigentes}</h2>
        </div>
        <div style={{ padding: '20px', backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }}>
          <span style={{ color: 'var(--color-texto-secundario)', fontSize: '0.85rem' }}>Unidades disponibles</span>
          <h2 style={{ fontSize: '2rem', color: 'var(--color-exito)' }}>{contadores.disponibles} / {unidades.length}</h2>
        </div>
        <div style={{ padding: '20px', backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }}>
          <span style={{ color: 'var(--color-texto-secundario)', fontSize: '0.85rem' }}>Préstamos vencidos</span>
          <h2 style={{ fontSize: '2rem', color: 'var(--color-vencido)' }}>{contadores.vencidos}</h2>
        </div>
        <div style={{ padding: '20px', backgroundColor: 'var(--color-superficie)', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }}>
          <span style={{ color: 'var(--color-texto-secundario)', fontSize: '0.85rem' }}>En mantenimiento</span>
          <h2 style={{ fontSize: '2rem', color: 'var(--color-advertencia)' }}>{contadores.mantenimiento}</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="grid-dos-columnas">
        <GraficoBarrasCSS titulo={'Préstamos por Carrera (' + equipos.length + ' modelos)'} datos={datosCarrera} />
        <GraficoBarrasCSS titulo="Estado del Inventario" datos={estadoInventario} />
      </div>
    </div>
  );
}

function RankingPage() {
  const { equipos, solicitudes } = useAlmacen();
  const datosEquipos = equipos
    .map((eq) => ({
      etiqueta: eq.nombre,
      valor: solicitudes.filter((s) => !s.esReservaTabla && String(s.equipoId) === String(eq.id)).length,
    }))
    .sort((a, b) => b.valor - a.valor);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1>Ranking de equipos</h1>
      <GraficoBarrasCSS titulo="Equipos más solicitados" datos={datosEquipos} />
      <div className="tabla-contenedor">
        <table className="tabla-base">
          <thead>
            <tr><th>#</th><th>Equipo</th><th>Solicitudes / Préstamos</th></tr>
          </thead>
          <tbody>
            {datosEquipos.map((item, idx) => (
              <tr key={item.etiqueta}>
                <td className="codigo-mono">{idx + 1}</td>
                <td>{item.etiqueta}</td>
                <td className="codigo-mono">{item.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContenedorEstudiante() {
  const { usuarioActual, acciones } = useAlmacen();
  return <LayoutEstudiante usuario={usuarioActual} onCerrarSesion={acciones.logout} />;
}

function ContenedorEncargado() {
  const { usuarioActual, contadores, ultimaSincronizacion, acciones } = useAlmacen();
  return (
    <LayoutEncargado
      usuario={usuarioActual}
      contadores={contadores}
      ultimaSincronizacion={ultimaSincronizacion}
      onCerrarSesion={acciones.logout}
    />
  );
}

function RutasAplicacion() {
  const { usuarioActual, cargando } = useAlmacen();

  if (cargando) {
    return (
      <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--color-texto-secundario)' }}>
        Cargando datos del almacén...
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<RutaPublicaSoloVisitante />}>
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<div className="pagina-cuenta"><InicioPage /></div>} />
          <Route path="/login" element={<div className="pagina-cuenta"><LoginPage /></div>} />
          <Route path="/crear-cuenta" element={<div className="pagina-cuenta"><CrearCuentaPage /></div>} />
          <Route path="/registro-estudiante" element={<div className="pagina-cuenta"><RegistroEstudiantePage /></div>} />
          <Route path="/registro-encargado" element={<div className="pagina-cuenta"><RegistroEncargadoPage /></div>} />
          <Route path="/recuperar" element={<div className="pagina-cuenta"><RecuperarPage /></div>} />
        </Route>
      </Route>

      <Route
        element={
          usuarioActual?.rol === 'encargado'
            ? <ContenedorEncargado />
            : usuarioActual?.rol === 'estudiante'
              ? <ContenedorEstudiante />
              : <LayoutPublico />
        }
      >
        <Route path="/catalogo" element={<CatalogoPage />} />
        <Route path="/catalogo/:equipoId" element={<DetalleEquipoPage />} />
      </Route>

      <Route element={<RutaProtegida rolesPermitidos={['estudiante', 'encargado']} />}>
        <Route element={usuarioActual?.rol === 'encargado' ? <ContenedorEncargado /> : <ContenedorEstudiante />}>
          <Route path="/constancia/:id" element={<ConstanciaPage />} />
          <Route path="/constancia" element={<ConstanciaPage />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida rolesPermitidos={['estudiante']} />}>
        <Route element={<ContenedorEstudiante />}>
          <Route path="/mi-cuenta" element={<div className="pagina-cuenta"><MiCuentaPage /></div>} />
          <Route path="/solicitar/:equipoId" element={<SolicitarProductoPage />} />
          <Route path="/solicitarproducto" element={<SolicitarProductoPage />} />
          <Route path="/mis-solicitudes" element={<MisSolicitudesPage />} />
          <Route path="/missolicitudes" element={<MisSolicitudesPage />} />
          <Route path="/calendario/:equipoId" element={<CalendarioPage />} />
          <Route path="/calendario" element={<CalendarioPage />} />
          <Route path="/mis-reservas" element={<MisReservasPage />} />
          <Route path="/reglamento" element={<ReglamentoEstudiante />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida rolesPermitidos={['encargado']} />}>
        <Route element={<ContenedorEncargado />}>
          <Route path="/encargado" element={<Navigate to="/encargado/solicitudes" replace />} />
          <Route path="/encargado/inventario" element={<InventarioPage />} />
          <Route path="/inventario" element={<InventarioPage />} />
          <Route path="/encargado/inventario/nuevo" element={<EquipoFormPage />} />
          <Route path="/encargado/inventario/:id/editar" element={<EquipoFormPage />} />
          <Route path="/encargado/inventario/:id" element={<DetalleInventarioPage />} />
          <Route path="/encargado/solicitudes" element={<div className="pagina"><BandejaPage /></div>} />
          <Route path="/bandeja" element={<div className="pagina"><BandejaPage /></div>} />
          <Route path="/encargado/entrega/:id" element={<div className="pagina"><EntregaPage /></div>} />
          <Route path="/entrega" element={<div className="pagina"><EntregaPage /></div>} />
          <Route path="/encargado/prestamos" element={<div className="pagina"><VigentesPage /></div>} />
          <Route path="/vigentes" element={<div className="pagina"><VigentesPage /></div>} />
          <Route path="/encargado/devoluciones" element={<DevolucionesPage />} />
          <Route path="/devoluciones" element={<DevolucionesPage />} />
          <Route path="/encargado/lista-espera" element={<ListaEsperaPage modo="espera" />} />
          <Route path="/lista-espera" element={<ListaEsperaPage modo="espera" />} />
          <Route path="/encargado/reservas" element={<ListaEsperaPage modo="reservas" />} />
          <Route path="/encargado/tablero" element={<TableroResumenPage />} />
          <Route path="/encargado/ranking" element={<RankingPage />} />
          <Route path="/encargado/usuarios" element={<UsuariosPage />} />
          <Route path="/encargado/usuarios/:id" element={<UsuariosPage />} />
          <Route path="/encargado/manual" element={<ManualEncargado />} />
        </Route>
      </Route>

      {/* Rutas 403/404 unificadas */}
      <Route
        element={
          usuarioActual?.rol === 'encargado'
            ? <ContenedorEncargado />
            : usuarioActual?.rol === 'estudiante'
              ? <ContenedorEstudiante />
              : <LayoutPublico />
        }
      >
        <Route path="/403" element={<div className="pagina-cuenta"><Error403Page /></div>} />
        <Route path="/404" element={<div className="pagina-cuenta"><Error404Page /></div>} />
      </Route>
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AlmacenProvider>
          <RutasAplicacion />
        </AlmacenProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
