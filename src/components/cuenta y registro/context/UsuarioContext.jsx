import React, { useMemo } from 'react';
import { useAlmacen } from '../../../context/AlmacenContext';

function normalizarUsuario(u) {
  if (!u) return null;
  const partes = (u.nombre || '').trim().split(/\s+/);
  const nombres = u.nombres || partes[0] || '';
  const apellidos = u.apellidos || partes.slice(1).join(' ') || nombres;

  return {
    ...u,
    nombres,
    apellidos,
    nombre: u.nombre || (nombres + ' ' + apellidos).trim(),
    celular: u.celular || '',
    prestamos: u.prestamos ?? 0,
    retrasos: u.retrasos ?? 0,
    deuda: Number(u.deuda ?? 0),
    motivoDeuda: u.motivoDeuda || '',
  };
}

export function UsuarioProvider({ children }) {
  return <>{children}</>;
}

export function useUsuario() {
  const { usuarioActual, acciones, usuarios } = useAlmacen();
  const usuarioSesion = useMemo(() => normalizarUsuario(usuarioActual), [usuarioActual]);

  const login = async (correo, clave, recordar = true) =>
    normalizarUsuario(await acciones.login(correo, clave, recordar));

  const existeCorreo = (correo) => {
    const objetivo = (correo || '').trim().toLowerCase();
    return usuarios.some((u) => (u.correo || '').toLowerCase() === objetivo);
  };

  const create = (datos) => {
    const nombreCompleto = ((datos.nombres || '') + ' ' + (datos.apellidos || '')).trim();
    const payload = { ...datos, nombre: datos.nombre || nombreCompleto };
    return datos.rol === 'encargado'
      ? acciones.registrarEncargado(payload)
      : acciones.registrarEstudiante(payload);
  };

  const update = async (correo, cambios) => {
    const objetivo = (correo || '').trim().toLowerCase();
    if (!usuarioSesion || (usuarioSesion.correo || '').toLowerCase() !== objetivo) {
      throw new Error('Inicia sesión para editar tu perfil.');
    }
    if (cambios.clave) {
      throw new Error('El cambio de contraseña aún no está habilitado en el servidor.');
    }
    const nombre = [
      cambios.nombres ?? usuarioSesion.nombres,
      cambios.apellidos ?? usuarioSesion.apellidos,
    ].join(' ').trim();
    const actualizado = await acciones.actualizarPerfil(usuarioSesion.id, {
      nombre,
      carrera: cambios.carrera ?? usuarioSesion.carrera,
      ciclo: cambios.ciclo ?? usuarioSesion.ciclo,
    });
    return normalizarUsuario(actualizado);
  };


  return {
    usuario: usuarioSesion,
    usuarioSesion,
    usuarios,
    login,
    logout: acciones.logout,
    registrarEstudiante: acciones.registrarEstudiante,
    registrarEncargado: acciones.registrarEncargado,
    existeCorreo,
    create,
    update,
  };
}
