// src/context/AlmacenContext.jsx
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { inicializarSemillaSiVacio } from '../services/storageRepo';
import { usuariosService } from '../services/usuariosService';
import { equiposService } from '../services/equiposService';
import { solicitudesService } from '../services/solicitudesService';

const AlmacenContext = createContext(null);

export function AlmacenProvider({ children, seedInicial = {} }) {
  const [usuarioActual, setUsuarioActual] = useState(() => usuariosService.obtenerSesion());
  const [usuarios, setUsuarios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [notificacion, setNotificacion] = useState(null);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState('');

  const recargarTodo = () => {
    setUsuarios(usuariosService.listar());
    setEquipos(equiposService.listarEquipos());
    setUnidades(equiposService.listarUnidades());
    setSolicitudes(solicitudesService.listar());
    setUltimaSincronizacion(new Date().toLocaleTimeString());
  };

  useEffect(() => {
    if (!localStorage.getItem('seed_v2_10_equipos')) {
      const preservar = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.toLowerCase().includes('sesion') || k === 'reservasH6' || k === 'solicitudes_catalogo')) {
          preservar[k] = localStorage.getItem(k);
        }
      }
      localStorage.clear();
      Object.entries(preservar).forEach(([k, v]) => localStorage.setItem(k, v));
      localStorage.setItem('seed_v2_10_equipos', '1');
    }
    inicializarSemillaSiVacio(seedInicial);
    recargarTodo();
  }, []);

  const notificar = (mensaje, tipo = 'exito') => {
    setNotificacion({ mensaje, tipo, id: Date.now() });
    setTimeout(() => {
      setNotificacion((prev) => (prev?.mensaje === mensaje ? null : prev));
    }, 4000);
  };

  // Contadores dinámicos para el menú lateral y tablero (elimina números fijos de rutas.js)
  const contadores = useMemo(() => {
    const hoy = new Date().toISOString().split('T')[0];
    const vigentes = solicitudes.filter((s) => s.estado === 'entregada');
    const vencidos = vigentes.filter((s) => s.fechaFin < hoy);
    const vencenHoy = vigentes.filter((s) => s.fechaFin === hoy);

    return {
      pendientes: solicitudes.filter((s) => s.estado === 'enviada').length,
      vigentes: vigentes.length,
      vencidos: vencidos.length,
      vencenHoy: vencenHoy.length,
      listaEspera: solicitudes.filter((s) => s.estado === 'lista_espera').length,
      disponibles: unidades.filter((u) => u.estado === 'disponible').length,
      mantenimiento: unidades.filter((u) => u.estado === 'mantenimiento').length,
    };
  }, [solicitudes, unidades]);

  // Operaciones con reglas de negocio + notificación automática
  const acciones = {
    login: (correo, clave) => {
      const user = usuariosService.autenticar(correo, clave);
      setUsuarioActual(user);
      notificar(`Bienvenido, ${user.nombre}`);
      return user;
    },

    logout: () => {
      usuariosService.cerrarSesion();
      setUsuarioActual(null);
      notificar('Sesión cerrada correctamente.', 'info');
    },

    registrarEstudiante: (datos) => {
      const creado = usuariosService.registrarEstudiante(datos);
      recargarTodo();
      notificar('Cuenta de estudiante creada. Ya puedes iniciar sesión.');
      return creado;
    },

    registrarEncargado: (datos) => {
      const creado = usuariosService.registrarEncargado(datos);
      recargarTodo();
      notificar('Cuenta de encargado registrada.');
      return creado;
    },

    crearSolicitudOReserva: (datos) => {
      const estudiante = usuarios.find((u) => u.id === datos.estudianteId);
      if (estudiante && estudiante.deuda > 0) {
        throw new Error(`Operación bloqueada: tienes una deuda pendiente de S/ ${estudiante.deuda.toFixed(2)}.`);
      }
      const res = solicitudesService.crear(datos);
      recargarTodo();
      notificar(
        datos.estado === 'lista_espera'
          ? 'Te has unido a la lista de espera.'
          : datos.tipo === 'reserva'
          ? 'Reserva registrada correctamente.'
          : 'Solicitud enviada al almacén.'
      );
      return res;
    },

    aprobarSolicitud: (id, unidadCodigo, motivo) => {
      const sol = solicitudes.find((s) => s.id === id);
      const est = usuarios.find((u) => u.id === sol?.estudianteId);
      if (est && est.deuda > 0) {
        throw new Error(`No se puede aprobar: el estudiante tiene deuda pendiente de S/ ${est.deuda.toFixed(2)}.`);
      }
      const res = solicitudesService.aprobar(id, unidadCodigo, motivo);
      recargarTodo();
      notificar(`Solicitud aprobada. Unidad asignada: ${unidadCodigo}`);
      return res;
    },

    rechazarSolicitud: (id, motivo) => {
      const res = solicitudesService.rechazar(id, motivo);
      recargarTodo();
      notificar('Solicitud rechazada.', 'advertencia');
      return res;
    },

    entregarEquipo: (id, payload) => {
      const res = solicitudesService.registrarEntrega(id, payload);
      equiposService.cambiarEstadoUnidad(res.unidadCodigo, 'prestada', `Préstamo ${res.codigoPrestamo}`);
      recargarTodo();
      notificar(`Entrega registrada con código ${res.codigoPrestamo}`);
      return res;
    },

    devolverEquipo: (id, payload) => {
      const equipo = equipos.find((e) => e.id === payload.equipoId);
      const res = solicitudesService.registrarDevolucion(id, {
        ...payload,
        penalidadDia: equipo?.condiciones?.penalidadDia || 10,
      });

      const nuevoEstadoUnidad =
        payload.estadoRetorno === 'danado' || payload.estadoRetorno === 'faltante'
          ? 'mantenimiento'
          : 'disponible';

      equiposService.cambiarEstadoUnidad(
        res.unidadCodigo,
        nuevoEstadoUnidad,
        payload.observaciones || `Retorno de ${res.codigoPrestamo}`
      );

      if (res.devolucion.penalidad > 0) {
        const est = usuarios.find((u) => u.id === res.estudianteId);
        if (est) {
          usuariosService.actualizarUsuario(est.id, {
            deuda: (est.deuda || 0) + res.devolucion.penalidad,
          });
        }
      }

      recargarTodo();
      notificar(
        res.devolucion.penalidad > 0
          ? `Devolución registrada con penalidad de S/ ${res.devolucion.penalidad.toFixed(2)}.`
          : 'Devolución registrada sin novedades.'
      );
      return res;
    },

    renovarPrestamo: (id, nuevaFechaFin) => {
      const res = solicitudesService.renovar(id, nuevaFechaFin);
      recargarTodo();
      notificar('Préstamo renovado exitosamente.');
      return res;
    },

    recargarTodo,
    notificar,
  };

  return (
    <AlmacenContext.Provider
      value={{
        usuarioActual,
        usuarios,
        equipos,
        unidades,
        solicitudes,
        contadores,
        ultimaSincronizacion,
        acciones,
      }}
    >
      {children}
      {/* Banner global de notificaciones tras operaciones de escritura */}
      {notificacion && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: 'var(--radio)',
            backgroundColor:
              notificacion.tipo === 'advertencia'
                ? 'var(--color-advertencia)'
                : notificacion.tipo === 'error'
                ? 'var(--color-vencido)'
                : 'var(--color-primario-oscuro)',
            color: 'var(--color-texto-inverso)',
            fontWeight: 600,
            zIndex: 2000,
          }}
        >
          {notificacion.mensaje}
        </div>
      )}
    </AlmacenContext.Provider>
  );
}

export const useAlmacen = () => {
  const ctx = useContext(AlmacenContext);
  if (!ctx) throw new Error('useAlmacen debe usarse dentro de AlmacenProvider');
  return ctx;
};