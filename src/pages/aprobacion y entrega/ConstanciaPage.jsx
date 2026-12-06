import { useEffect, useState } from 'react';
import "../../styles/aprobacion y entrega/base.css";
import "../../styles/aprobacion y entrega/layout.css";
import "../../styles/aprobacion y entrega/componentes.css";
import "../../styles/aprobacion y entrega/historia4.css";

import { api } from '../../api.js';
import { useSearchParams } from 'react-router-dom';
export default function ConstanciaPage() {
    useEffect(() => {
        document.title = 'Constancia de entrega · Almacén de Equipos';
    }, []);

    const [params] = useSearchParams();
    const id = params.get('solicitud');
    const [sol, setSol] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => {
        if (!id) return;
        const peticion = new AbortController();
        api('/solicitudes/' + encodeURIComponent(id), { signal: peticion.signal }).then(setSol)
            .catch(e => { if (!peticion.signal.aborted) setError(e.message); });
        return () => peticion.abort();
    }, [id]);
    if (!id || !sol?.entrega) return <p>{error || (id && !sol ? 'Cargando…' : 'Selecciona un préstamo entregado para ver la constancia.')}</p>;
    return (
        <>
            <div className="encabezado-pantalla">
                <h1 className="titulo-pantalla">Constancia de entrega</h1>
                <div className="encabezado-pantalla__acciones">
                    {/* Por ahora "Descargar PDF" abre el diálogo de impresión: ahí se puede elegir "Guardar como PDF" */}
                    <button type="button" className="btn btn--secondary" onClick={() => window.print()}>
                        Descargar PDF
                    </button>
                    <button type="button" className="btn btn--primary" onClick={() => window.print()}>
                        Imprimir
                    </button>
                </div>
            </div>

            <article className="constancia">
                <header className="constancia__cabecera">
                    <p className="constancia__institucion">Universidad de Lima · Facultad de Ingeniería</p>
                    <h2 className="constancia__titulo">Constancia de entrega de equipo</h2>
                </header>

                <dl className="constancia__datos">
                    <div className="constancia__dato">
                        <dt className="campo__etiqueta">Código de préstamo</dt>
                        <dd className="codigo">{sol.codigoPrestamo}</dd>
                    </div>

                    <div className="constancia__dato">
                        <dt className="campo__etiqueta">Estudiante</dt>
                        <dd>
                            {sol.estudianteId}</dd>
                    </div>

                    <div className="constancia__dato">
                        <dt className="campo__etiqueta">Curso asociado</dt>
                        <dd>
                            {sol.curso}</dd>
                    </div>

                    <div className="constancia__dato">
                        <dt className="campo__etiqueta">Equipo y unidad</dt>
                        <dd>
                            {sol.equipoId} · {sol.unidadCodigo}</dd>
                    </div>

                    <div className="constancia__dato">
                        <dt className="campo__etiqueta">Fechas</dt>
                        <dd>
                            Entrega: <span className="codigo">{sol.entrega.fecha}</span>
                            <br />
                            Devolución: <span className="codigo">{sol.fechaFin}</span>
                        </dd>
                    </div>
                </dl>

                <section>
                    <h3 className="subtitulo">Accesorios entregados</h3>
                    <table className="tabla tabla--simple">
                        <thead>
                            <tr>
                                <th scope="col">Accesorio</th>
                                <th scope="col">Entregado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sol.entrega.accesoriosEntregados.map((a) => (
                                <tr key={a}>
                                    <td>{a}</td>
                                    <td>Sí</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <p className="constancia__declaracion">
                    Declaro recibir el equipo en las condiciones descritas y me comprometo a devolverlo en la fecha pactada.
                    {sol.entrega.observaciones}
                </p>

                <div className="constancia__firmas">
                    <div className="constancia__firma">
                        <span className="constancia__linea"></span>
                        <p>Firma del estudiante</p>
                    </div>
                    <div className="constancia__firma">
                        <span className="constancia__linea"></span>
                        <p>Firma del encargado de almacén</p>
                    </div>
                </div>
            </article>
        </>
    );
}