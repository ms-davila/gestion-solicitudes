// src/services/usuariosService.js
import { CLAVES, leerColeccion, guardarColeccion } from './storageRepo';

const sanitizarUsuario = ({ clave, ...usuarioPublico }) => usuarioPublico;

export const usuariosService = {
  listar() {
    return leerColeccion(CLAVES.USUARIOS).map(sanitizarUsuario);
  },

  obtenerPorId(id) {
    const u = leerColeccion(CLAVES.USUARIOS).find((x) => x.id === id);
    return u ? sanitizarUsuario(u) : null;
  },

  autenticar(correo, clave) {
    const usuarios = leerColeccion(CLAVES.USUARIOS);
    const encontrado = usuarios.find(
      (u) => u.correo.toLowerCase() === correo.trim().toLowerCase() && u.clave === clave
    );
    if (!encontrado) throw new Error('Credenciales incorrectas.');
    if (encontrado.estado === 'bloqueado') {
      throw new Error(`Cuenta bloqueada: ${encontrado.motivoBloqueo || 'Incumplimiento registrado.'}`);
    }
    const publico = sanitizarUsuario(encontrado);
    localStorage.setItem(CLAVES.SESION, JSON.stringify(publico));
    return publico;
  },

  obtenerSesion() {
    try {
      const raw = localStorage.getItem(CLAVES.SESION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  cerrarSesion() {
    localStorage.removeItem(CLAVES.SESION);
  },

  registrarEstudiante(datos) {
    const correo = datos.correo.trim().toLowerCase();
    if (!correo.endsWith('@aloe.ulima.edu.pe') && !correo.endsWith('@ulima.edu.pe')) {
      throw new Error('Debe usar un correo institucional (@aloe.ulima.edu.pe o @ulima.edu.pe).');
    }
    const usuarios = leerColeccion(CLAVES.USUARIOS);
    if (usuarios.some((u) => u.correo.toLowerCase() === correo)) {
      throw new Error('El correo ya se encuentra registrado.');
    }
    const nuevo = {
      id: `USR-${Date.now()}`,
      codigo: datos.codigo,
      nombre: datos.nombre.trim(),
      correo,
      clave: datos.clave, // Se cifrará en Express en la entrega 2
      rol: 'estudiante',
      carrera: datos.carrera,
      ciclo: datos.ciclo,
      estado: 'activo',
      deuda: 0,
    };
    guardarColeccion(CLAVES.USUARIOS, [...usuarios, nuevo]);
    return sanitizarUsuario(nuevo);
  },

  registrarEncargado(datos) {
    const correo = datos.correo.trim().toLowerCase();
    if (!correo.endsWith('@ulima.edu.pe')) {
      throw new Error('El encargado debe usar correo @ulima.edu.pe.');
    }
    const usuarios = leerColeccion(CLAVES.USUARIOS);
    if (usuarios.some((u) => u.correo.toLowerCase() === correo)) {
      throw new Error('El correo ya se encuentra registrado.');
    }
    const nuevo = {
      id: `USR-${Date.now()}`,
      codigo: datos.codigo || `ENC-${Math.floor(1000 + Math.random() * 9000)}`,
      nombre: datos.nombre.trim(),
      correo,
      clave: datos.clave,
      rol: 'encargado',
      almacenAsignado: datos.almacenAsignado || 'Almacén Central',
      estado: 'activo',
      deuda: 0,
    };
    guardarColeccion(CLAVES.USUARIOS, [...usuarios, nuevo]);
    return sanitizarUsuario(nuevo);
  },

  actualizarUsuario(id, cambios) {
    const usuarios = leerColeccion(CLAVES.USUARIOS);
    const idx = usuarios.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('Usuario no encontrado.');
    const { clave, ...cambiosSeguros } = cambios;
    usuarios[idx] = { ...usuarios[idx], ...cambiosSeguros };
    guardarColeccion(CLAVES.USUARIOS, usuarios);

    const sesion = this.obtenerSesion();
    if (sesion && sesion.id === id) {
      localStorage.setItem(CLAVES.SESION, JSON.stringify(sanitizarUsuario(usuarios[idx])));
    }
    return sanitizarUsuario(usuarios[idx]);
  },
};