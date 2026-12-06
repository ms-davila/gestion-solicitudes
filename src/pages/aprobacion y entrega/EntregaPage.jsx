import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import "../../styles/aprobacion y entrega/base.css";
import "../../styles/aprobacion y entrega/layout.css";
import "../../styles/aprobacion y entrega/componentes.css";
import "../../styles/aprobacion y entrega/historia4.css";

import { api } from '../../api.js';

export default function EntregaPage() {
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Registrar entrega · Almacén de Equipos';
    }, []);

    const [params] = useSearchParams();
    const id = params.get('solicitud');
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    useEffect(() => {
        if (!id) return;
        const peticion = new AbortController();
        const opciones = { signal: peticion.signal };
        async function cargar() {
            const sol = await api('/solicitudes/' + encodeURIComponent(id), opciones);
            const [equipo, estudiante] = await Promise.all([
                api('/equipos/' + encodeURIComponent(sol.equipoId), opciones),
                api('/usuarios/' + encodeURIComponent(sol.estudianteId), opciones),
            ]);
            setDatos({ sol, equipo, estudiante });
        }
        cargar().catch(e => { if (!peticion.signal.aborted) setError(e.message); });
        return () => peticion.abort();
    }, [id]);
    async function registrar(e) {
        e.preventDefault();
        if (enviando) return;
        const form = new FormData(e.currentTarget);
        setEnviando(true);
        try {
            await api('/solicitudes/' + encodeURIComponent(id) + '/entregar', { method: 'PATCH', body: {
                accesoriosEntregados: form.getAll('accesorio'), observaciones: form.get('observaciones'), fechaEntrega: form.get('fecha'),
            } });
            navigate('/constancia?solicitud=' + encodeURIComponent(id));
        } catch (e) { setError(e.message); setEnviando(false); }
    }
    if (!id) return <Link to="/bandeja">Selecciona una solicitud aprobada en la bandeja.</Link>;
    if (!datos) return <p>{error || 'Cargando solicitud…'}</p>;
    const { sol, equipo, estudiante } = datos;
    return (
        <>
            <nav className="migas" aria-label="Ruta de navegación">
                <Link to="/bandeja">Solicitudes</Link> /{' '}
                <a href="#" className="codigo">{sol.id}</a> /{' '}
                <span>Registrar entrega</span>
            </nav>

            <h1 className="titulo-pantalla">Registrar entrega</h1>

            {error && <p role="alert">{error}</p>} <form className="formulario" onSubmit={registrar}>
                <section className="resumen" aria-label="Datos del préstamo">
                    <dl className="resumen__lista">
                        <div className="resumen__item">
                            <dt className="campo__etiqueta">Estudiante</dt>
                            <dd>{estudiante.nombre}</dd>
                        </div>
                        <div className="resumen__item">
                            <dt className="campo__etiqueta">Código de solicitud</dt>
                            <dd className="codigo">{sol.id}</dd>
                        </div>
                        <div className="resumen__item">
                            <dt className="campo__etiqueta">Equipo y unidad</dt>
                            <dd>{equipo.nombre} · <span className="codigo">{sol.unidadCodigo}</span></dd>
                        </div>
                        <div className="resumen__item">
                            <dt className="campo__etiqueta">Devolución pactada</dt>
                            <dd className="codigo">{sol.fechaFin}</dd>
                        </div>
                    </dl>
                </section>

                <fieldset className="campo-grupo">
                    <legend className="subtitulo">Accesorios entregados</legend>
                    {equipo.accesorios.map((a) => (
                        <label className="checklist__item" key={a}>
                            <input type="checkbox" name="accesorio" value={a} defaultChecked />
                            <span>{a}</span>
                            {a.nota && <span className="texto-auxiliar">{a.nota}</span>}
                        </label>
                    ))}
                </fieldset>

                <div className="campo">
                    <label className="campo__etiqueta" htmlFor="fecha-entrega">Fecha de entrega</label>
                    <input
                        className="campo__input codigo"
                        type="date" name="fecha" required
                        id="fecha-entrega"
                        defaultValue={new Date().toLocaleDateString("sv-SE")}
                    />
                </div>

                <div className="campo">
                    <label className="campo__etiqueta" htmlFor="observaciones">Observaciones del estado inicial</label>
                    <textarea
                        className="campo__input"
                        id="observaciones"
                        rows={4}
                        name="observaciones"
                    />
                </div>

                <div className="formulario__acciones">
                    <Link className="btn btn--secondary" to="/bandeja">Cancelar</Link>
                    <button className="btn btn--primary" type="submit" disabled={enviando}>
                        Registrar entrega y generar constancia
                    </button>
                </div>
            </form>
        </>
    );
}