import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { useAlmacen } from '../../context/AlmacenContext';
import "../../styles/aprobacion y entrega/base.css";
import "../../styles/aprobacion y entrega/layout.css";
import "../../styles/aprobacion y entrega/componentes.css";
import "../../styles/aprobacion y entrega/historia4.css";

export default function EntregaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { solicitudes, equipos, usuarios, acciones } = useAlmacen();

  const solicitud = solicitudes.find((s) => !s.esReservaTabla && String(s.id) === String(id));
  const equipo = equipos.find((e) => String(e.id) === String(solicitud?.equipoId));
  const estudiante = usuarios.find((u) => String(u.id) === String(solicitud?.estudianteId));

  const ahora = new Date();
  const hoyLocal = [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, '0'),
    String(ahora.getDate()).padStart(2, '0'),
  ].join('-');

  const [accesoriosMarcados, setAccesoriosMarcados] = useState(() => equipo?.accesorios || []);
  const [fechaEntrega, setFechaEntrega] = useState(hoyLocal);
  const [observaciones, setObservaciones] = useState('Equipo operativo, sin novedades físicas.');

  useEffect(() => {
    document.title = 'Registrar entrega · Almacén de Equipos';
    if (equipo?.accesorios) setAccesoriosMarcados(equipo.accesorios);
  }, [equipo]);

  if (!solicitud) return <Navigate to="/404" replace />;

  const toggleAccesorio = (acc) => {
    setAccesoriosMarcados((prev) => prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]);
  };

  const registrar = async (e) => {
    e.preventDefault();
    try {
      await acciones.entregarEquipo(solicitud.id, {
      fecha: fechaEntrega,
      accesoriosEntregados: accesoriosMarcados,
      observaciones,
    });
      navigate('/constancia/' + solicitud.id);
    } catch (err) {
      acciones.notificar(err.message, 'error');
    }
  };

  return (
    <>
      <nav className="migas">
        <Link to="/encargado/solicitudes">Solicitudes</Link> / <span className="codigo">{solicitud.id}</span> / <span>Registrar entrega</span>
      </nav>
      <h1 className="titulo-pantalla">Registrar entrega</h1>

      <form className="formulario" onSubmit={registrar}>
        <section className="resumen">
          <dl className="resumen__lista">
            <div className="resumen__item">
              <dt className="campo__etiqueta">Estudiante</dt>
              <dd>{estudiante?.nombre}</dd>
            </div>
            <div className="resumen__item">
              <dt className="campo__etiqueta">Solicitud</dt>
              <dd className="codigo">{solicitud.id}</dd>
            </div>
            <div className="resumen__item">
              <dt className="campo__etiqueta">Equipo y unidad</dt>
              <dd>{equipo?.nombre} · <span className="codigo">{solicitud.unidadCodigo}</span></dd>
            </div>
            <div className="resumen__item">
              <dt className="campo__etiqueta">Devolución pactada</dt>
              <dd className="codigo">{solicitud.fechaFin}</dd>
            </div>
          </dl>
        </section>

        <fieldset className="campo-grupo">
          <legend className="subtitulo">Accesorios entregados</legend>
          {(equipo?.accesorios || []).map((acc) => (
            <label className="checklist__item" key={acc}>
              <input type="checkbox" checked={accesoriosMarcados.includes(acc)} onChange={() => toggleAccesorio(acc)} />
              <span>{acc}</span>
            </label>
          ))}
        </fieldset>

        <div className="campo">
          <label className="campo__etiqueta" htmlFor="fecha-entrega">Fecha de entrega</label>
          <input className="campo__input codigo" type="date" id="fecha-entrega" value={fechaEntrega} onChange={(e) => setFechaEntrega(e.target.value)} />
        </div>

        <div className="campo">
          <label className="campo__etiqueta" htmlFor="observaciones">Observaciones del estado inicial</label>
          <textarea className="campo__input" id="observaciones" rows={4} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
        </div>

        <div className="formulario__acciones">
          <Link className="btn btn--secondary" to="/encargado/solicitudes">Cancelar</Link>
          <button className="btn btn--primary" type="submit">Registrar entrega y generar constancia</button>
        </div>
      </form>
    </>
  );
}
