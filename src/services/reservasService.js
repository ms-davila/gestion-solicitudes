// src/services/reservasService.js  (este archivo no estaba en tu zip del frontend)
import { api } from './api';

export const reservasService = {
  listar: (filtros) => api.get('/reservas', filtros),
  listaEspera: () => api.get('/reservas/lista-espera'),
  crear: ({ equipoId, inicio, fin }) => api.post('/reservas', { equipoId, inicio, fin }),
  cancelar: (id) => api.patch(`/reservas/${id}/cancelar`),
};