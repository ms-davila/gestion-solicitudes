// src/services/solicitudesService.js
import { api } from './api';

export const solicitudesService = {
  listar: (filtros) => api.get('/solicitudes', filtros),
  obtener: (id) => api.get(`/solicitudes/${id}`),
  contadores: () => api.get('/solicitudes/contadores'),
  obtenerUnidadesLibresEnRango: (equipoId, fechaInicio, fechaFin) =>
    api.get('/solicitudes/unidades-libres', { equipoId, fechaInicio, fechaFin }),
  porCodigoPrestamo: (codigo) => api.get(`/solicitudes/prestamo/${encodeURIComponent(codigo)}`),

  crear: (datos) => api.post('/solicitudes', datos),
  retirar: (id) => api.patch(`/solicitudes/${id}/cancelar`),
  aprobar: (id, unidadCodigo, motivo) => api.patch(`/solicitudes/${id}/aprobar`, { unidadCodigo, motivo }),
  rechazar: (id, motivo) => api.patch(`/solicitudes/${id}/rechazar`, { motivo }),
  registrarEntrega: (id, payload) => api.patch(`/solicitudes/${id}/entregar`, payload),
  registrarDevolucion: (id, payload) => api.patch(`/solicitudes/${id}/devolver`, payload),
  renovar: (id, nuevaFechaFin) => api.patch(`/solicitudes/${id}/renovar`, { nuevaFechaFin }),
};