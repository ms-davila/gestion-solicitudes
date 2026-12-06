import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { inicioPorRol } from '../../../rutas.js';
import Campo from '../Campo/Campo.jsx';
import Aviso from '../Aviso/Aviso.jsx';

const Login = () => {

    const { login } = useUsuario();
    const navigate = useNavigate();

    const [correo, setCorreo] = useState('');
    const [visible, setVisible] = useState(false);
    const [clave, setClave] = useState('');
    const [recordar, setRecordar] = useState(false);

    const [intentos, setIntentos] = useState(5);     
    const [errores, setErrores] = useState({});      
    const [aviso, setAviso] = useState(null);        
    const [ingresando, setIngresando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();   

        if (ingresando) return;
        setIngresando(true);
        let usuario;
        try {
            usuario = await login(correo.trim().toLowerCase(), clave, recordar);
        } catch (error) {
            if (error.status === 401) setIntentos((cantidad) => Math.max(0, cantidad - 1));
            setAviso({ clase: 'alerta-roja', contenido: error.message });
            setIngresando(false);
            return;
        }
        setErrores({});
        setIngresando(true);
        // estudiante -> /mi-cuenta · encargado -> /inventario
        const destino = inicioPorRol(usuario.rol);

        let espera = 800;
        if (usuario.deuda > 0) {
            espera = 2500;
            setAviso({
                clase: 'alerta-amarilla',
                contenido: (
                    <>
                        <b>Cuenta bloqueada:</b> penalidad pendiente de S/ {usuario.deuda.toFixed(2)} {usuario.motivoDeuda}.
                        Puedes ingresar para ver tu historial, pero no solicitar equipos hasta regularizar en Tesorería.
                    </>
                ),
            });
        } else {
            setAviso(null);
        }
        setTimeout(() => navigate(destino), espera);
    };

    return (
        <main>
            <section className="tarjeta tarjeta-estrecha">
                <h1>Inicia sesión</h1>
                <p className="texto-ayuda">Usa tu correo institucional para solicitar y seguir tus préstamos.</p>

                <form onSubmit={handleSubmit}>
                    <Campo
                        etiqueta="CORREO INSTITUCIONAL"
                        nombre="correo"
                        valor={correo}
                        onChange={e => setCorreo(e.target.value)}
                        error={errores.correo}
                        placeholder="tucorreo@aloe.ulima.edu.pe"
                        mono
                    />
                    <div className="grupo-campo">
                        <label className="etiqueta-campo" htmlFor="login-clave">CONTRASEÑA</label>
                        <div style={{ position: 'relative' }}>
                            <input id="login-clave" name="clave" autoComplete="current-password"
                                className={errores.clave !== undefined ? 'campo campo-error' : 'campo'}
                                type={visible ? 'text' : 'password'} value={clave}
                                onChange={e => setClave(e.target.value)} placeholder="••••••••"
                                style={{ width: '100%', boxSizing: 'border-box', paddingRight: 44 }} />
                            <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                onClick={() => setVisible(v => !v)}
                                style={{ position: 'absolute', inset: '0 0 0 auto', width: 40, display: 'grid', placeItems: 'center', background: 'transparent', color: '#304f5b', border: 0, cursor: 'pointer' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                                    <circle cx="12" cy="12" r="3" />
                                    {visible && <path d="m3 3 18 18" />}
                                </svg>
                            </button>
                        </div>
                        {errores.clave && <span className="ayuda-error">{errores.clave}</span>}
                    </div>

                    <div className="fila-enlaces">
                        <label>
                            <input type="checkbox" checked={recordar} onChange={e => setRecordar(e.target.checked)} /> Recordarme
                        </label>
                        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
                    </div>

                    <Aviso aviso={aviso} />

                    <button type="submit" className="boton boton-primario boton-ancho" disabled={ingresando || intentos <= 0}>
                        {ingresando ? 'Ingresando…' : 'Ingresar'}
                    </button>
                </form>

                <p className="texto-ayuda texto-centro" style={{ marginTop: '15px' }}>
                    ¿No tienes cuenta? <Link to="/crear-cuenta">Crear cuenta</Link>
                </p>
            </section>
        </main>
    );
}

export default Login