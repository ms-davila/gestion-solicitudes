import { useState, useEffect } from "react";
import "../../styles/reservas/ListaEspera.css";

import HeaderEncargado from "../compartidos/HeaderEncargado.jsx";
import MenuLateral from "../compartidos/MenuLateral.jsx";

import { api } from "../../api.js";

function ListaEspera() {
  const [listaEspera, setListaEspera] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const peticion = new AbortController();
    api('/reservas/lista-espera', { signal: peticion.signal }).then(setListaEspera)
      .catch((e) => { if (!peticion.signal.aborted) setError(e.message); });
    return () => peticion.abort();
  }, []);
  function formatearFecha(fecha) {
    if (!fecha) return "—";

    const [anio, mes, dia] = fecha.split("-");
    return `${dia}/${mes}/${anio}`;
  }

  return (
    <div className="espera-page">
      <HeaderEncargado />

      <div className="espera-cuerpo">
        <MenuLateral />

        <main className="espera-main">
          <div className="espera-encabezado">
            <div>
              <h1>Lista de espera</h1>
              <p>
                Consulta las solicitudes pendientes de disponibilidad.
              </p>
            </div>
          </div>

          <section className="espera-tarjeta">
            {error && <p role="alert">{error}</p>}
            <h2>Reservas en espera ({listaEspera.length})</h2>

            <div className="espera-tabla-contenedor">
              <table className="espera-tabla">
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Estudiante</th>
                    <th>Fecha de inicio</th>
                    <th>Fecha de fin</th>
                    <th>Estado</th>
                    <th>Posición</th>
                  </tr>
                </thead>

                <tbody>
                  {listaEspera.length > 0 ? (
                    listaEspera.map((reserva) => (
                      <tr key={reserva.id}>
                        <td>{reserva.equipo}</td>
                        <td>{reserva.estudiante}</td>
                        <td>{formatearFecha(reserva.inicio)}</td>
                        <td>{formatearFecha(reserva.fin)}</td>
                        <td>
                          <span className="espera-estado">
                            En espera
                          </span>
                        </td>
                        <td>
                          <span className="espera-posicion">
                            {reserva.posicion}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="espera-vacio">
                        No hay reservas en lista de espera.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      <footer className="espera-footer">
        <span>Almacén de Equipos · Facultad de Ingeniería</span>
        <span>almacen.equipos@aloe.ulima.edu.pe · Anexo 3120</span>
      </footer>
    </div>
  );
}

export default ListaEspera;
