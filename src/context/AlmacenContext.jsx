import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { usuariosService } from '../services/usuariosService';
import { equiposService } from '../services/equiposService';
import { solicitudesService } from '../services/solicitudesService';
import { reservasService } from '../services/reservasService';

function obtenerFechaLocalHoy() {
  const ahora = new Date();
  return [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, '0'),
    String(ahora.getDate()).padStart(2, '0'),
  ].join('-');
}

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

  const notificacionTimerRef = useRef(null);

  const notificar = (mensaje, tipo = 'exito') => {
    if (notificacionTimerRef.current) clearTimeout(notificacionTimerRef.current);
    setNotificacion({ mensaje, tipo, id: Date.now() });
    notificacionTimerRef.current = setTimeout(() => {
      setNotificacion(null);
    }, 4000);
  };

  // Al abrir la app, confirma que el token guardado sigue siendo valido.
  useEffect(() => {
    if (!usuariosService.obtenerSesion()) return undefined;
    let activo = true;
    usuariosService.validarSesion().then((u) => {
      if (!activo) return;
      if (u) {
        setUsuarioActual(u);
      } else {
        setUsuarioActual(null);
        setSolicitudes([]);
        setUsuarios([]);
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  const recargarTodo = useCallback(async (sesionOverride) => {
    const sesion = sesionOverride !== undefined ? sesionOverride : usuariosService.obtenerSesion();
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

    const listaSol = (resSol.status === 'fulfilled' ? resSol.value : []).map((s) => ({
      ...s,
      fechaInicio: s.fechaInicio ? String(s.fechaInicio).slice(0, 10) : s.fechaInicio,
      fechaFin: s.fechaFin ? String(s.fechaFin).slice(0, 10) : s.fechaFin,
      esReservaTabla: false,
    }));
    const listaRes =
      resRes.status === 'fulfilled'
        ? resRes.value.map((r) => {
            const estRaw = (r.estado || '').toLowerCase().trim();
            let estadoNorm =
              estRaw === 'en espera' || estRaw === 'lista_espera'
                ? 'lista_espera'
                : estRaw === 'aprobada' || estRaw === 'confirmada'
                  ? 'confirmada'
                  : estRaw;

            const estudianteIdNorm =
              r.estudianteId ??
              r.usuarioId ??
              r.estudiante_id ??
              (sesion?.rol === 'estudiante' ? sesion.id : undefined);
            const fIni = String(r.fechaInicio || r.inicio || '').slice(0, 10);
            const fFin = String(r.fechaFin || r.fin || '').slice(0, 10);

            if (estadoNorm === 'confirmada') {
              const tienePrestamoAceptado = listaSol.some((sol) => {
                const solEst = (sol.estado || '').toLowerCase();
                const sIni = String(sol.fechaInicio || '').slice(0, 10);
                const sFin = String(sol.fechaFin || '').slice(0, 10);
                const coincideId = r.solicitudId && String(sol.id) === String(r.solicitudId);
                const coincideDatos =
                  String(sol.estudianteId) === String(estudianteIdNorm) &&
                  String(sol.equipoId) === String(r.equipoId) &&
                  fIni <= sFin &&
                  fFin >= sIni;
                return ['aprobada', 'entregada', 'devuelta'].includes(solEst) && (coincideId || coincideDatos);
              });
              if (tienePrestamoAceptado) estadoNorm = 'completada';
            }

            return {
              ...r,
              tipo: 'reserva',
              esReservaTabla: true,
              estudianteId: estudianteIdNorm,
              fechaInicio: r.fechaInicio || r.inicio,
              fechaFin: r.fechaFin || r.fin,
              estado: estadoNorm,
            };
          })
        : [];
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
    const hoy = obtenerFechaLocalHoy();
    const vigentes = solicitudes.filter((s) => !s.esReservaTabla && s.estado === 'entregada');
    return {
      pendientes: solicitudes.filter((s) => !s.esReservaTabla && s.estado === 'enviada').length,
      vigentes: vigentes.length,
      vencidos: vigentes.filter((s) => s.fechaFin < hoy).length,
      vencenHoy: vigentes.filter((s) => s.fechaFin === hoy).length,
      listaEspera: solicitudes.filter((s) => s.estado === 'lista_espera').length,
      disponibles: unidades.filter((u) => u.estado === 'disponible').length,
      mantenimiento: unidades.filter((u) => u.estado === 'mantenimiento').length,
    };
  }, [solicitudes, unidades]);

  const acciones = {
    login: async (correo, clave, recordar = true) => {
      const user = await usuariosService.autenticar(correo, clave, recordar);
      await recargarTodo(user);
      setUsuarioActual(user);
      if (Number(user.deuda) > 0) {
        notificar(
          `Cuenta con penalidad pendiente de S/ ${Number(user.deuda).toFixed(2)}. Regularízala en Tesorería.`,
          'advertencia'
        );
      } else {
        notificar(`Bienvenido, ${user.nombre}`);
      }
      return user;
    },

    logout: () => {
      usuariosService.cerrarSesion();
      setUsuarioActual(null);
      setSolicitudes([]);
      setUsuarios([]);
      notificar('Sesión cerrada correctamente.', 'info');
    },

    actualizarPerfil: async (id, cambios) => {
      const actualizado = await usuariosService.actualizarUsuario(id, cambios);
      setUsuarioActual(actualizado);
      return actualizado;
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
          ...(datos.reservaId ? { reservaId: datos.reservaId } : {}),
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

    asignarDesdeListaEspera: async (item, unidadCodigo, motivo) => {
      const res = item?.esReservaTabla
        ? await reservasService.asignar(item.id, unidadCodigo, motivo)
        : await solicitudesService.aprobar(item.id, unidadCodigo, motivo);
      await recargarTodo();
      notificar(`Unidad ${unidadCodigo} asignada desde lista de espera.`);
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