import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUsuario } from '../context/UsuarioContext.jsx';
import Campo from '../Campo/Campo.jsx';
import Aviso from '../Aviso/Aviso.jsx';
import fondoLogin from '../../../assets/fondop.png'; 
import { Eye, EyeOff } from 'lucide-react';

const Login = () => {

    const { login } = useUsuario();

    const [correo, setCorreo] = useState('');
    const [clave, setClave] = useState('');
    const [recordar, setRecordar] = useState(false);

    const [intentos, setIntentos] = useState(5);     
    const [errores, setErrores] = useState({});      
    const [aviso, setAviso] = useState(null);        
    const [ingresando, setIngresando] = useState(false);
    const [mostrarClave, setMostrarClave] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        let usuario;
        try {
            usuario = await login(correo.trim().toLowerCase(), clave, recordar);
        } catch (error) {
            if (error.status === 401) {
                const quedan = Math.max(0, intentos - 1);
                setIntentos(quedan);
                setErrores({ correo: '', clave: 'Verifica tus datos e inténtalo otra vez.' });
                setAviso({
                    clase: 'alerta-roja',
                    contenido: quedan > 0
                        ? <><b>Correo o contraseña incorrectos.</b> Te quedan {quedan} intentos.</>
                        : <><b>Demasiados intentos.</b> Espera unos minutos antes de volver a intentar.</>,
                });
            } else {
                setAviso({ clase: 'alerta-roja', contenido: error.message });
            }
            return;
        }

        setErrores({});
        setIngresando(true);
        setAviso(null);
        
    };

    return (
        <div
            className="login-fondo"
            style={{ '--fondo-login': `url(${fondoLogin})` }}
        >
            <main>
                <section className="tarjeta tarjeta-estrecha tarjeta-login">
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
                            <label className="etiqueta-campo" htmlFor="login-clave">
                                CONTRASEÑA
                            </label>

                            <div style={{ position: "relative" }}>
                                <input
                                    id="login-clave"
                                    name="clave"
                                    className="campo"
                                    type={mostrarClave ? "text" : "password"}
                                    value={clave}
                                    onChange={e => setClave(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    style={{
                                        width: "100%",
                                        boxSizing: "border-box",
                                        paddingRight: 44
                                    }}
                                />

                                <button
                                    type="button"
                                    aria-label={mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    onClick={() => setMostrarClave(visible => !visible)}
                                    style={{
                                        position: "absolute",
                                        top: 0,
                                        right: 0,
                                        height: "100%",
                                        width: 40,
                                        background: "transparent",
                                        border: 0,
                                        cursor: "pointer",
                                    }}
                                >
                                    {mostrarClave ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>

                            {errores.clave && (
                                <span className="ayuda-error">{errores.clave}</span>
                            )}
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
        </div>
    );
}

export default Login