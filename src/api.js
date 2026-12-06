const base = (import.meta.env.VITE_API_URL || 'http://localhost:3005').replace(/\/$/, '');
const claveSesion = 'prestamos.api.token';

export function tokenSesion() {
  return sessionStorage.getItem(claveSesion) || localStorage.getItem(claveSesion);
}

export function guardarToken(token, recordar = false) {
  sessionStorage.removeItem(claveSesion);
  localStorage.removeItem(claveSesion);
  if (token) (recordar ? localStorage : sessionStorage).setItem(claveSesion, token);
}

export async function api(ruta, { method = 'GET', body, signal } = {}) {
  const token = tokenSesion();
  const response = await fetch(base + ruta, {
    method,
    signal,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const datos = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok || (datos === null && response.status !== 204)) {
    const error = new Error(datos?.message || 'La API no devolvió una respuesta válida.');
    error.status = response.status;
    error.campos = datos?.errores;
    throw error;
  }
  return datos;
}

export async function cargarCatalogo(signal) {
  const [equipos, resumen] = await Promise.all([
    api('/equipos', { signal }),
    api('/equipos/resumen', { signal }),
  ]);
  return equipos.map((equipo) => {
    const stock = resumen[equipo.id] || {};
    return {
      ...equipo,
      foto: equipo.imagenUrl?.replace(/^\/public\//, '/'),
      disponible: stock.disponible || 0,
      existente: (stock.disponible || 0) + (stock.prestada || 0) + (stock.mantenimiento || 0),
    };
  });
}
