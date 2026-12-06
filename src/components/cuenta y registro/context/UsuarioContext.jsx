import { createContext, useContext, useEffect, useState } from 'react';
import { api, guardarToken, tokenSesion } from '../../../api.js';

const UsuarioContext = createContext(null);

function adaptarUsuario(usuario) {
    const [nombres, ...apellidos] = usuario.nombre.trim().split(/\s+/);
    return { ...usuario, nombres, apellidos: apellidos.join(' '), almacen: usuario.almacenAsignado };
}

export function UsuarioProvider({ children }) {
    const [usuarioSesion, setUsuario] = useState(null);
    const [cargandoSesion, setCargando] = useState(() => Boolean(tokenSesion()));

    useEffect(() => {
        if (!tokenSesion()) return;
        const peticion = new AbortController();
        api('/usuarios/me', { signal: peticion.signal })
            .then((usuario) => setUsuario(adaptarUsuario(usuario)))
            .catch((error) => {
                if (!peticion.signal.aborted && [401, 403].includes(error.status)) guardarToken(null);
            })
            .finally(() => { if (!peticion.signal.aborted) setCargando(false); });
        return () => peticion.abort();
    }, []);

    async function login(correo, clave, recordar) {
        const { usuario, token } = await api('/usuarios/login', { method: 'POST', body: { correo, clave } });
        const sesion = adaptarUsuario(usuario);
        guardarToken(token, recordar);
        setUsuario(sesion);
        return sesion;
    }

    function logout() {
        guardarToken(null);
        setUsuario(null);
    }

    async function create(datos) {
        const { rol, nombres, apellidos, almacen, invitacion, codigo, carrera, ciclo, correo, clave } = datos;
        await api(`/usuarios/registro/${rol}`, {
            method: 'POST',
            body: { nombre: `${nombres} ${apellidos}`, codigo, carrera, ciclo, correo, clave, invitacion, almacenAsignado: almacen },
        });
    }

    async function update(correo, datos) {
        if (usuarioSesion?.correo !== correo) throw new Error('Inicia sesión para editar tu perfil.');
        if (datos.clave) throw new Error('El cambio de contraseña aún no está habilitado en la API.');
        const usuario = await api(`/usuarios/${encodeURIComponent(usuarioSesion.id)}`, {
            method: 'PATCH',
            body: {
                nombre: [datos.nombres ?? usuarioSesion.nombres, datos.apellidos ?? usuarioSesion.apellidos].join(' ').trim(),
                carrera: datos.carrera,
                ciclo: datos.ciclo,
                almacenAsignado: datos.almacen,
            },
        });
        setUsuario(adaptarUsuario(usuario));
    }

    return (
        <UsuarioContext.Provider value={{ usuarios: usuarioSesion ? [usuarioSesion] : [], usuarioSesion, cargandoSesion,
            existeCorreo: (correo) => usuarioSesion?.correo === correo, login, logout, create, update }}>
            {children}
        </UsuarioContext.Provider>
    );
}

export const useUsuario = () => useContext(UsuarioContext);
