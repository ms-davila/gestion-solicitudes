import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { usuariosService } from '../services/usuariosService';
import { equiposService } from '../services/equiposService';
import { solicitudesService } from '../services/solicitudesService';
import { reservasService } from '../services/reservasService';

const AlmacenContext = createContext(null);

export function AlmacenProvider({ children }) {
  const [usuarioActual, setUsuarioActual] = useState(() => usuariosService.obtenerSesion());
  const [usuarios, setUsuarios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [notificacion, setNotificacion] = useState(null);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState('');

  const notificar = (mensaje, tipo = 'exito') => {
    setNotificacion({ mensaje, tipo, id: Date.now() });
    setTimeout(() => {
      setNotificacion((prev) => (prev?.mensaje === mensaje ? null : prev));
    }, 4000);
  };

  const recargarTodo = useCallback(async () => {
    const sesion = usuariosService.obtenerSesion();
    const promesas = [
      equiposService.listarEquipos(),
      equiposService.listarUnidades(),
      sesion ? solicitudesService.listar() : Promise.resolve([]),
      sesion ? reservasService.listar() : Promise.resolve([]),
      sesion?.rol === 'encargado' ? usuariosService.listar() : Promise.resolve([]),
    ];

    const [resEq, resUni, resSol, resRes, resUsr] = await Promise.allSettled(promesas);

    if (resEq.status === 'fulfilled') setEquipos(resEq.value);
    if (resUni.status === 'fulfilled') setUnidades(resUni.value);

    const listaSol = resSol.status === 'fulfilled' ? resSol.value : [];
    const listaRes = resRes.status === 'fulfilled' ? resRes.value : [];
    setSolicitudes([...listaSol, ...listaRes]);

    if (resUsr.status === 'fulfilled' && resUsr.value.length > 0) {
      setUsuarios(resUsr.value);
    }

    setUltimaSincronizacion(new Date().toLocaleTimeString());
    setCargando(false);
  }, []);

  useEffect(() => {
    recargarTodo();
  }, [recargarTodo]);

  const contadores = useMemo(() => {
    const hoy = new Date().toISOString().split('T')[0];
    const vigentes = solicitudes.filter((s) => s.estado === 'entregada');
    return {
      pendientes: solicitudes.filter((s) => s.estado === 'enviada').length,
      vigentes: vigentes.length,
      vencidos: vigentes.filter((s) => s.fechaFin < hoy).length,
      vencenHoy: vigentes.filter((s) => s.fechaFin === hoy).length,
      listaEspera: solicitudes.filter((s) => s.estado === 'lista_espera').length,
      disponibles: unidades.filter((u) => u.estado === 'disponible').length,
      mantenimiento: unidades.filter((u) => u.estado === 'mantenimiento').length,
    };
  }, [solicitudes, unidades]);

  const acciones = {
    login: async (correo, clave) => {
      const user = await usuariosService.autenticar(correo, clave);
      setUsuarioActual(user);
      await recargarTodo();
      notificar(`Bienvenido, ${user.nombre}`);
      return user;
    },

    logout: () => {
      usuariosService.cerrarSesion();
      setUsuarioActual(null);
      setSolicitudes([]);
      setUsuarios([]);
      notificar('Sesión cerrada correctamente.', 'info');
    },

    registrarEstudiante: async (datos) => {
      const creado = await usuariosService.registrarEstudiante(datos);
      notificar('Cuenta de estudiante creada. Ya puedes iniciar sesión.');
      return creado;
    },

    registrarEncargado: async (datos) => {
      const creado = await usuariosService.registrarEncargado(datos);
      notificar('Cuenta de encargado registrada.');
      return creado;
    },

    crearEquipo: async (datos) => {
      const creado = await equiposService.crearEquipo(datos);
      await recargarTodo();
      notificar(`Equipo "${creado.nombre || datos.nombre}" registrado.`);
      return creado;
    },

    actualizarEquipo: async (id, cambios) => {
      await equiposService.actualizarEquipo(id, cambios);
      await recargarTodo();
      notificar('Cambios del equipo guardados.');
    },

    eliminarEquipo: async (id) => {
      await equiposService.eliminarEquipo(id);
      await recargarTodo();
      notificar('Equipo eliminado del inventario.', 'advertencia');
    },

    crearUnidad: async (equipoId, { codigo, ubicacion }) => {
      const nueva = await equiposService.crearUnidad({
        codigo: codigo.trim().toUpperCase(),
        equipoId,
        ubicacion: ubicacion.trim(),
      });
      await recargarTodo();
      notificar(`Unidad ${nueva.codigo} agregada.`);
      return nueva;
    },

    cambiarEstadoUnidad: async (codigo, estado, motivo) => {
      await equiposService.cambiarEstadoUnidad(codigo, estado, motivo);
      await recargarTodo();
      notificar(`Unidad ${codigo} actualizada a "${estado}".`);
    },

    crearSolicitudOReserva: async (datos) => {
      let res;
      if (datos.tipo === 'reserva') {
        res = await reservasService.crear({
          equipoId: datos.equipoId,
          inicio: datos.fechaInicio,
          fin: datos.fechaFin,
        });
      } else {
        res = await solicitudesService.crear({
          equipoId: datos.equipoId,
          fechaInicio: datos.fechaInicio,
          fechaFin: datos.fechaFin,
          curso: datos.curso,
          motivo: datos.motivo,
        });
      }
      await recargarTodo();
      notificar(
        res.estado === 'lista_espera'
          ? 'Te has unido a la lista de espera.'
          : datos.tipo === 'reserva'
          ? 'Reserva registrada correctamente.'
          : 'Solicitud enviada al almacén.'
      );
      return res;
    },

    retirarSolicitud: async (id) => {
      await solicitudesService.retirar(id);
      await recargarTodo();
      notificar('Solicitud retirada.', 'info');
    },

    cancelarReserva: async (id) => {
      await reservasService.cancelar(id);
      await recargarTodo();
      notificar('Reserva cancelada.', 'info');
    },

    aprobarSolicitud: async (id, unidadCodigo, motivo) => {
      const res = await solicitudesService.aprobar(id, unidadCodigo, motivo);
      await recargarTodo();
      notificar(`Solicitud aprobada. Unidad asignada: ${unidadCodigo}`);
      return res;
    },

    rechazarSolicitud: async (id, motivo) => {
      const res = await solicitudesService.rechazar(id, motivo);
      await recargarTodo();
      notificar('Solicitud rechazada.', 'advertencia');
      return res;
    },

    entregarEquipo: async (id, payload) => {
      const res = await solicitudesService.registrarEntrega(id, payload);
      await recargarTodo();
      notificar(`Entrega registrada con código ${res.codigoPrestamo}`);
      return res;
    },

    devolverEquipo: async (id, payload) => {
      const res = await solicitudesService.registrarDevolucion(id, payload);
      await recargarTodo();
      notificar('Devolución registrada correctamente.');
      return res;
    },

    renovarPrestamo: async (id, nuevaFechaFin) => {
      const res = await solicitudesService.renovar(id, nuevaFechaFin);
      await recargarTodo();
      notificar('Préstamo renovado exitosamente.');
      return res;
    },

    registrarPago: async (usuarioId) => {
      await usuariosService.actualizarUsuario(usuarioId, { deuda: 0 });
      await recargarTodo();
      notificar('Pago registrado. Deuda saldada.');
    },

    toggleBloqueoUsuario: async (usuarioId, bloquear, motivo = '') => {
      await usuariosService.actualizarUsuario(usuarioId, {
        estado: bloquear ? 'bloqueado' : 'activo',
        motivoBloqueo: bloquear ? motivo : '',
      });
      await recargarTodo();
      notificar(bloquear ? 'Cuenta bloqueada.' : 'Cuenta habilitada.', bloquear ? 'advertencia' : 'exito');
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
        cargando,
        ultimaSincronizacion,
        acciones,
      }}
    >
      {children}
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