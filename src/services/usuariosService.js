// src/services/usuariosService.js
import { api, sesionLocal } from './api';

export const usuariosService = {
  listar: (filtros) => api.get('/usuarios', filtros),
  obtenerPorId: (id) => api.get(`/usuarios/${id}`),

  async autenticar(correo, clave) {
    const { usuario, token } = await api.post('/usuarios/login', {
      correo: correo.trim().toLowerCase(),
      clave,
    });
    sesionLocal.guardar(usuario, token);
    return usuario;
  },

  obtenerSesion: () => sesionLocal.usuario(),
  cerrarSesion: () => sesionLocal.limpiar(),

  registrarEstudiante: (datos) => api.post('/usuarios/registro/estudiante', datos),
  registrarEncargado: (datos) => api.post('/usuarios/registro/encargado', datos),

  async actualizarUsuario(id, cambios) {
    const actualizado = await api.patch(`/usuarios/${id}`, cambios);
    const sesion = sesionLocal.usuario();
    if (sesion && sesion.id === id) sesionLocal.guardar(actualizado, sesionLocal.token());
    return actualizado;
  },
};