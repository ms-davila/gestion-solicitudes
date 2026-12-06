import React from 'react';
import { Link } from 'react-router-dom';
import './ManualEncargado.css';

const secciones = [
  {
    titulo: 'Requisitos para solicitar un préstamo',
    descripcion: 'Condiciones de acceso al servicio.',
    pasos: [
      'Contar con una cuenta de estudiante registrada.',
      'Mantener la cuenta activa.',
      'Seleccionar un equipo disponible en el catálogo.',
      'Completar correctamente los datos de la solicitud.',
      'Contar con autorización docente cuando el equipo lo requiera.'
    ]
  },
  {
    titulo: 'Solicitudes de préstamo',
    descripcion: 'Procedimiento para solicitar equipos.',
    pasos: [
      'Consulta los equipos disponibles en el catálogo.',
      'Revisa las condiciones particulares del equipo.',
      'Selecciona las fechas de inicio y fin del préstamo.',
      'Indica el curso y motivo de la solicitud.',
      'Espera la aprobación del encargado antes de recoger el equipo.'
    ]
  },
  {
    titulo: 'Reservas y lista de espera',
    descripcion: 'Disponibilidad y programación de equipos.',
    pasos: [
      'Consulta el calendario de disponibilidad del equipo.',
      'Selecciona las fechas en las que necesitas utilizarlo.',
      'Revisa el estado de tu reserva desde Mis reservas.',
      'Si la reserva se encuentra en espera, consulta periódicamente su estado.',
      'Cancela las reservas que ya no necesites.'
    ]
  },
  {
    titulo: 'Duración del préstamo',
    descripcion: 'Plazos y condiciones de renovación.',
    pasos: [
      'Respeta la duración máxima establecida para cada equipo.',
      'Consulta la fecha de devolución asignada.',
      'La renovación está sujeta a las condiciones del equipo.',
      'Devuelve el equipo dentro del plazo establecido.'
    ]
  },
  {
    titulo: 'Responsabilidad del estudiante',
    descripcion: 'Uso adecuado y conservación de los equipos.',
    pasos: [
      'Verifica el estado del equipo al momento de recibirlo.',
      'Comprueba que todos los accesorios estén presentes.',
      'Utiliza el equipo de manera responsable.',
      'Evita daños, pérdidas o usos no autorizados.',
      'Comunica cualquier inconveniente al encargado.'
    ]
  },
  {
    titulo: 'Devolución de equipos',
    descripcion: 'Procedimiento para finalizar el préstamo.',
    pasos: [
      'Entrega el equipo dentro del plazo establecido.',
      'Devuelve todos los accesorios recibidos.',
      'Permite que el encargado verifique el estado del equipo.',
      'Consulta el estado final de tu préstamo.'
    ]
  },
  {
    titulo: 'Penalidades y restricciones',
    descripcion: 'Consecuencias por incumplimiento.',
    pasos: [
      'Los retrasos pueden generar penalidades económicas.',
      'El monto por día depende de las condiciones del equipo.',
      'Los daños o pérdidas deben comunicarse al encargado.',
      'Consulta las deudas y el estado de tu cuenta.',
      'Una cuenta bloqueada puede tener restricciones de acceso al servicio.'
    ]
  }
];

export default function ReglamentoEstudiante() {
  return (
    <div className="manual-encargado">

      <div className="manual-ruta">
        <Link to="/catalogo">Inicio</Link>
        <span> / Reglamento de préstamo</span>
      </div>

      <header className="manual-portada">
        <span className="manual-etiqueta">
          INFORMACIÓN PARA ESTUDIANTES
        </span>

        <h1>Reglamento de préstamo</h1>

        <p>
          Sistema de Gestión de Préstamos de Equipos
        </p>

        <p>
          Conoce las condiciones, responsabilidades
          y procedimientos para utilizar los equipos
          del almacén.
        </p>
      </header>

      <div className="manual-aviso">
        <strong>Importante</strong>
        <p>
          Antes de solicitar o reservar un equipo,
          revisa las condiciones del préstamo y
          las responsabilidades que debes cumplir.
        </p>
      </div>

      <h2>Normas y condiciones del servicio</h2>

      <div className="manual-secciones">
        {secciones.map((seccion, index) => (
          <details
            className="manual-seccion"
            key={index}
          >
            <summary>
              <span className="manual-numero">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="manual-info">
                <h3>{seccion.titulo}</h3>
                <p>{seccion.descripcion}</p>
              </div>

              <span className="manual-flecha">⌄</span>
            </summary>

            <div className="manual-contenido">
              <ol>
                {seccion.pasos.map((paso, i) => (
                  <li key={i}>{paso}</li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </div>

      <div className="manual-recomendaciones">
        <h2>Recuerda</h2>

        <p>
          El uso responsable de los equipos permite
          que otros estudiantes también puedan
          acceder a los recursos del almacén.
        </p>

        <Link
          to="/catalogo"
          className="manual-boton"
        >
          Ir al catálogo →
        </Link>
      </div>

      <div className="manual-version">
        Reglamento de préstamo · Versión 1.0
      </div>

    </div>
  );
}