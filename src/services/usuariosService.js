// src/services/usuariosService.js
import { api, sesionLocal } from './api';

export const usuariosService = {
  listar: (filtros) => api.get('/usuarios', filtros),
  obtenerPorId: (id) => api.get(`/usuarios/${id}`),
  yo: () => api.get('/usuarios/me'),

  // Confirma con el servidor que el token guardado sigue valido. Devuelve el usuario o null.
  async validarSesion() {
    if (!sesionLocal.token()) return null;
    try {
      const usuario = await api.get('/usuarios/me');
      sesionLocal.actualizarUsuario(usuario);
      return usuario;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        sesionLocal.limpiar();
        return null;
      }
      return sesionLocal.usuario(); // sin conexion: se conserva la sesion local
    }
  },

  async autenticar(correo, clave, recordar = true) {
    const { usuario, token } = await api.post('/usuarios/login', {
      correo: correo.trim().toLowerCase(),
      clave,
    });
    sesionLocal.guardar(usuario, token, recordar);
    return usuario;
  },

  obtenerSesion: () => sesionLocal.usuario(),
  cerrarSesion: () => sesionLocal.limpiar(),

  registrarEstudiante: (datos) => api.post('/usuarios/registro/estudiante', datos),
  registrarEncargado: (datos) => api.post('/usuarios/registro/encargado', datos),

  async actualizarUsuario(id, cambios) {
    const actualizado = await api.patch(`/usuarios/${id}`, cambios);
    const sesion = sesionLocal.usuario();
    if (sesion && sesion.id === id) sesionLocal.actualizarUsuario(actualizado);
    return actualizado;
  },
};