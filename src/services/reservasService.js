// src/services/reservasService.js  (este archivo no estaba en tu zip del frontend)
import { api } from './api';

export const reservasService = {
  listar: (filtros) => api.get('/reservas', filtros),
  listaEspera: () => api.get('/reservas/lista-espera'),
  crear: ({ equipoId, inicio, fin }) => api.post('/reservas', { equipoId, inicio, fin }),
  asignar: (id, unidadCodigo, motivo) => api.patch(`/reservas/${id}/asignar`, { unidadCodigo, motivo }),
  cancelar: (id) => api.patch(`/reservas/${id}/cancelar`),
  // Cupos reales por dia: { 'YYYY-MM-DD': { reservadas, prestadas, libres } }
  ocupacion: (equipoId, inicio, fin) => api.get('/reservas/ocupacion', { equipoId, inicio, fin }),
};