// src/services/solicitudesService.js
import { CLAVES, leerColeccion, guardarColeccion } from './storageRepo';

function haySolapamiento(inicioA, finA, inicioB, finB) {
  return inicioA <= finB && finA >= inicioB;
}

export const solicitudesService = {
  listar() {
    return leerColeccion(CLAVES.SOLICITUDES);
  },

  obtenerUnidadesLibresEnRango(equipoId, fechaInicio, fechaFin) {
    const unidades = leerColeccion(CLAVES.UNIDADES).filter(
      (u) => u.equipoId === equipoId && u.estado !== 'baja' && u.estado !== 'mantenimiento'
    );
    const solicitudes = this.listar().filter(
      (s) =>
        s.equipoId === equipoId &&
        ['aprobada', 'entregada', 'reservada'].includes(s.estado) &&
        haySolapamiento(fechaInicio, fechaFin, s.fechaInicio, s.fechaFin)
    );

    const codigosOcupados = new Set(solicitudes.map((s) => s.unidadCodigo).filter(Boolean));
    const reservasSinUnidad = solicitudes.filter((s) => !s.unidadCodigo).length;

    const libres = unidades.filter((u) => !codigosOcupados.has(u.codigo));
    return libres.slice(reservasSinUnidad);
  },

  crear(datos) {
    const solicitudes = this.listar();
    const nueva = {
      id: `SOL-${Date.now()}`,
      codigoPrestamo: null,
      tipo: datos.tipo || 'solicitud',
      estudianteId: datos.estudianteId,
      equipoId: datos.equipoId,
      unidadCodigo: null,
      fechaInicio: datos.fechaInicio,
      fechaFin: datos.fechaFin,
      curso: datos.curso || '',
      motivo: datos.motivo || '',
      estado: datos.estado || 'enviada',
      motivoResolucion: '',
      creadoEn: new Date().toISOString().split('T')[0],
      entrega: null,
      devolucion: null,
      renovaciones: [],
    };
    guardarColeccion(CLAVES.SOLICITUDES, [nueva, ...solicitudes]);
    return nueva;
  },

  aprobar(id, unidadCodigo, motivoResolucion = 'Aprobada') {
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Solicitud no encontrada.');
    if (!unidadCodigo) throw new Error('Debe asignar una unidad disponible.');

    solicitudes[idx] = {
      ...solicitudes[idx],
      estado: 'aprobada',
      unidadCodigo,
      motivoResolucion,
    };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },

  rechazar(id, motivoResolucion) {
    if (!motivoResolucion || motivoResolucion.trim().length < 5) {
      throw new Error('Debe indicar el motivo del rechazo.');
    }
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Solicitud no encontrada.');
    solicitudes[idx] = { ...solicitudes[idx], estado: 'rechazada', motivoResolucion };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },

  registrarEntrega(id, { accesoriosEntregados, observaciones, fechaEntrega }) {
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Solicitud no encontrada.');

    const anio = new Date().getFullYear();
    const correlativo = String(solicitudes.filter((s) => s.codigoPrestamo).length + 1).padStart(4, '0');
    const codigoPrestamo = `PRE-${anio}-${correlativo}`;

    solicitudes[idx] = {
      ...solicitudes[idx],
      estado: 'entregada',
      codigoPrestamo,
      entrega: {
        fecha: fechaEntrega || new Date().toISOString().split('T')[0],
        accesoriosEntregados: accesoriosEntregados || [],
        observaciones: observaciones || 'Sin observaciones.',
      },
    };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },

  registrarDevolucion(id, { fechaDevolucion, estadoRetorno, accesoriosDevueltos, observaciones, penalidadDia }) {
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Préstamo no encontrado.');

    const sol = solicitudes[idx];
    const pactada = new Date(sol.fechaFin);
    const real = new Date(fechaDevolucion);
    const diffMs = real - pactada;
    const diasRetraso = diffMs > 0 ? Math.ceil(diffMs / (1000 * 60 * 60 * 24)) : 0;
    const penalidad = diasRetraso * (penalidadDia || 10);

    solicitudes[idx] = {
      ...sol,
      estado: 'devuelta',
      devolucion: {
        fecha: fechaDevolucion,
        estadoRetorno,
        accesoriosDevueltos: accesoriosDevueltos || [],
        observaciones: observaciones || '',
        diasRetraso,
        penalidad,
      },
    };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },

  renovar(id, nuevaFechaFin) {
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Préstamo no encontrado.');

    const sol = solicitudes[idx];
    const hayEspera = solicitudes.some(
      (s) => s.equipoId === sol.equipoId && s.estado === 'lista_espera'
    );
    if (hayEspera) {
      throw new Error('No se puede renovar: existen solicitudes en lista de espera para este equipo.');
    }

    solicitudes[idx] = {
      ...sol,
      fechaFin: nuevaFechaFin,
      renovaciones: [...(sol.renovaciones || []), { fechaAnterior: sol.fechaFin, nuevaFechaFin }],
    };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },

  cambiarEstado(id, nuevoEstado, motivo = '') {
    const solicitudes = this.listar();
    const idx = solicitudes.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Registro no encontrado.');
    solicitudes[idx] = {
      ...solicitudes[idx],
      estado: nuevoEstado,
      ...(motivo ? { motivoResolucion: motivo } : {}),
    };
    guardarColeccion(CLAVES.SOLICITUDES, solicitudes);
    return solicitudes[idx];
  },
};