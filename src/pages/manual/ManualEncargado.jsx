import React from 'react';
import { Link } from 'react-router-dom';
import './ManualEncargado.css';

const secciones = [
  {
    numero: '01',
    titulo: 'Gestión de inventario',
    descripcion: 'Administra los equipos y unidades del almacén.',
    ruta: '/encargado/inventario',
    pasos: [
      'Ingresa al módulo de inventario.',
      'Selecciona la opción para registrar un nuevo equipo.',
      'Completa el nombre, marca, modelo y categoría.',
      'Selecciona una fotografía desde tu computadora.',
      'Configura las condiciones del préstamo.',
      'Guarda el equipo y registra sus unidades.',
      'Desde el inventario puedes editar equipos y administrar sus unidades.'
    ]
  },
  {
    numero: '02',
    titulo: 'Gestión de solicitudes',
    descripcion: 'Revisa las solicitudes realizadas por los estudiantes.',
    ruta: '/encargado/solicitudes',
    pasos: [
      'Ingresa a la bandeja de solicitudes.',
      'Selecciona una solicitud pendiente.',
      'Revisa los datos del estudiante, equipo y fechas.',
      'Verifica la disponibilidad del equipo.',
      'Aprueba o rechaza la solicitud según corresponda.'
    ]
  },
  {
    numero: '03',
    titulo: 'Entrega de equipos',
    descripcion: 'Registra la entrega de equipos aprobados.',
    ruta: '/encargado/solicitudes',
    pasos: [
      'Localiza una solicitud aprobada.',
      'Ingresa a la opción de entrega.',
      'Verifica la unidad asignada al préstamo.',
      'Comprueba los accesorios y registra las observaciones.',
      'Confirma la entrega del equipo.'
    ]
  },
  {
    numero: '04',
    titulo: 'Préstamos vigentes',
    descripcion: 'Supervisa los equipos que se encuentran prestados.',
    ruta: '/encargado/prestamos',
    pasos: [
      'Ingresa al módulo de préstamos vigentes.',
      'Consulta los equipos actualmente prestados.',
      'Revisa las fechas de devolución.',
      'Identifica los préstamos vencidos o próximos a vencer.'
    ]
  },
  {
    numero: '05',
    titulo: 'Devoluciones y penalidades',
    descripcion: 'Registra la devolución y el estado de los equipos.',
    ruta: '/encargado/devoluciones',
    pasos: [
      'Ingresa al módulo de devoluciones.',
      'Selecciona el préstamo correspondiente.',
      'Verifica el estado del equipo y sus accesorios.',
      'Registra las observaciones de la devolución.',
      'Revisa las penalidades correspondientes, si existen.',
      'Confirma la devolución.'
    ]
  },
  {
    numero: '06',
    titulo: 'Gestión de reservas',
    descripcion: 'Consulta las reservas realizadas por los estudiantes.',
    ruta: '/encargado/reservas',
    pasos: [
      'Ingresa al módulo de reservas.',
      'Consulta el equipo, estudiante y fechas reservadas.',
      'Revisa el estado de cada reserva.',
      'Supervisa las reservas confirmadas, completadas y canceladas.'
    ]
  },
  {
    numero: '07',
    titulo: 'Lista de espera',
    descripcion: 'Supervisa las reservas pendientes de disponibilidad.',
    ruta: '/encargado/lista-espera',
    pasos: [
      'Ingresa al módulo de lista de espera.',
      'Consulta los estudiantes que esperan un equipo.',
      'Verifica la disponibilidad de las unidades.',
      'Revisa el estado de las reservas pendientes.'
    ]
  },
  {
    numero: '08',
    titulo: 'Gestión de usuarios',
    descripcion: 'Consulta y administra a los estudiantes registrados.',
    ruta: '/encargado/usuarios',
    pasos: [
      'Ingresa al módulo de usuarios.',
      'Busca al estudiante correspondiente.',
      'Consulta su información y estado.',
      'Revisa las deudas y penalidades registradas.',
      'Administra su estado según corresponda.'
    ]
  },
  {
    numero: '09',
    titulo: 'Tablero del almacén',
    descripcion: 'Consulta los indicadores generales del sistema.',
    ruta: '/encargado/tablero',
    pasos: [
      'Ingresa al tablero del almacén.',
      'Consulta la cantidad de préstamos vigentes.',
      'Revisa las unidades disponibles y en mantenimiento.',
      'Identifica los préstamos vencidos.',
      'Consulta los gráficos del inventario y préstamos por carrera.'
    ]
  },
  {
    numero: '10',
    titulo: 'Ranking de equipos',
    descripcion: 'Identifica los equipos más solicitados.',
    ruta: '/encargado/ranking',
    pasos: [
      'Ingresa al módulo de ranking.',
      'Consulta el gráfico de equipos más solicitados.',
      'Revisa la cantidad de solicitudes por equipo.',
      'Utiliza esta información para evaluar la demanda del inventario.'
    ]
  }
];

export default function ManualEncargado() {
  return (
    <div className="manual-encargado">

      <div className="manual-ruta">
        <Link to="/encargado">Inicio</Link>
        <span> / Manual del encargado</span>
      </div>

      <header className="manual-portada">
        <span className="manual-etiqueta">
          GUÍA DE USUARIO
        </span>

        <h1>Manual del encargado</h1>

        <p>
          Sistema de Gestión de Préstamos de Equipos
        </p>

        <p>
          Aprende a utilizar los módulos del sistema y
          administrar correctamente el almacén.
        </p>
      </header>

      <div className="manual-aviso">
        <strong>Bienvenido, encargado.</strong>
        <p>
          Selecciona una sección para consultar las
          instrucciones de cada módulo.
        </p>
      </div>

      <h2>Contenido del manual</h2>

      <div className="manual-secciones">
        {secciones.map((seccion) => (
          <details
            className="manual-seccion"
            key={seccion.numero}
          >
            <summary>
              <span className="manual-numero">
                {seccion.numero}
              </span>

              <div className="manual-info">
                <h3>{seccion.titulo}</h3>
                <p>{seccion.descripcion}</p>
              </div>

              <span className="manual-flecha">⌄</span>
            </summary>

            <div className="manual-contenido">
              <h4>Pasos a seguir</h4>

              <ol>
                {seccion.pasos.map((paso, index) => (
                  <li key={index}>{paso}</li>
                ))}
              </ol>

              <Link
                to={seccion.ruta}
                className="manual-boton"
              >
                Ir al módulo →
              </Link>
            </div>
          </details>
        ))}
      </div>

      <div className="manual-recomendaciones">
        <h2>Recomendaciones generales</h2>

        <ul>
          <li>
            Verifica la información antes de confirmar
            cualquier operación.
          </li>
          <li>
            Mantén actualizado el estado de las unidades.
          </li>
          <li>
            Conserva el historial de solicitudes y reservas.
          </li>
          <li>
            No compartas tus credenciales de acceso.
          </li>
          <li>
            Cierra sesión al terminar tus actividades.
          </li>
        </ul>
      </div>

      <div className="manual-version">
        Manual del encargado · Versión 1.0
      </div>

    </div>
  );
}