// src/services/equiposService.js
import { api } from './api';

export const equiposService = {
  listarEquipos: (filtros) => api.get('/equipos', filtros),
  listarUnidades: (filtros) => api.get('/unidades', filtros),

  crearEquipo: (equipo) => api.post('/equipos', equipo),
  actualizarEquipo: (id, cambios) => api.put(`/equipos/${id}`, cambios),
  eliminarEquipo: (id) => api.delete(`/equipos/${id}`),

  crearUnidad: (unidad) => api.post('/unidades', unidad),
  cambiarEstadoUnidad: (codigo, estado, motivoEstado = '') =>
    api.patch(`/unidades/${encodeURIComponent(codigo)}/estado`, { estado, motivoEstado }),
};