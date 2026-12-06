// src/services/api.js — cliente HTTP único hacia el backend Express
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3005';

const CLAVE_TOKEN = 'ulima_token';
const CLAVE_SESION = 'ulima_sesion_activa';

const almacenConToken = () => (sessionStorage.getItem(CLAVE_TOKEN) ? sessionStorage : localStorage);

export const sesionLocal = {
  // recordar = true  -> localStorage  (la sesión sigue al cerrar el navegador)
  // recordar = false -> sessionStorage (la sesión termina al cerrar la pestaña)
  guardar(usuario, token, recordar = true) {
    sesionLocal.limpiar();
    const almacen = recordar ? localStorage : sessionStorage;
    almacen.setItem(CLAVE_TOKEN, token);
    almacen.setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  // Refresca el usuario guardado sin cambiar de almacenamiento
  actualizarUsuario(usuario) {
    almacenConToken().setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  usuario() {
    try {
      const raw = sessionStorage.getItem(CLAVE_SESION) || localStorage.getItem(CLAVE_SESION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  token: () => sessionStorage.getItem(CLAVE_TOKEN) || localStorage.getItem(CLAVE_TOKEN),
  limpiar() {
    for (const almacen of [sessionStorage, localStorage]) {
      almacen.removeItem(CLAVE_TOKEN);
      almacen.removeItem(CLAVE_SESION);
    }
  },
};

async function request(ruta, { method = 'GET', body, query } = {}) {
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v != null && v !== '')).toString()
    : '';

  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = sesionLocal.token();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${ruta}${qs}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) sesionLocal.limpiar(); // token vencido o inválido
    const err = new Error(data?.message || `Error ${res.status}`);
    err.status = res.status;
    err.errores = data?.errores;
    throw err;
  }
  return data;
}

export const api = {
  get: (ruta, query) => request(ruta, { query }),
  post: (ruta, body) => request(ruta, { method: 'POST', body }),
  put: (ruta, body) => request(ruta, { method: 'PUT', body }),
  patch: (ruta, body) => request(ruta, { method: 'PATCH', body }),
  delete: (ruta) => request(ruta, { method: 'DELETE' }),
};