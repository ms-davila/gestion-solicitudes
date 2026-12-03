// src/services/storageRepo.js
const CLAVES = {
  USUARIOS: 'ulima_usuarios',
  EQUIPOS: 'ulima_equipos',
  UNIDADES: 'ulima_unidades',
  SOLICITUDES: 'ulima_solicitudes',
  SESION: 'ulima_sesion_activa',
};

export function leerColeccion(clave, fallback = []) {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function guardarColeccion(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

export function inicializarSemillaSiVacio(seedData) {
  if (!localStorage.getItem(CLAVES.EQUIPOS)) {
    guardarColeccion(CLAVES.USUARIOS, seedData.usuarios || []);
    guardarColeccion(CLAVES.EQUIPOS, seedData.equipos || []);
    guardarColeccion(CLAVES.UNIDADES, seedData.unidades || []);
    guardarColeccion(CLAVES.SOLICITUDES, seedData.solicitudes || []);
  }
}

export { CLAVES };