import React, { useState } from "react";

export default function ModalAprobarSolicitud({ solicitud, unidades, onCerrar, onConfirmar }) {
  const [unidad, setUnidad] = useState(unidades[0]?.codigo || "");
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__fondo" onClick={onCerrar} />
      <div className="modal__caja">
        <h2 className="modal__titulo">Aprobar solicitud</h2>
        <p className="texto-auxiliar">{solicitud.equipo} · {solicitud.solicitante} · <span className="codigo">{solicitud.fechas}</span></p>
        <form onSubmit={(e) => { e.preventDefault(); onConfirmar(unidad); }}>
          <fieldset className="campo-grupo">
            <legend className="campo__etiqueta">Asigna una unidad</legend>
            {unidades.map((u) => (
              <label className="opcion-unidad" key={u.codigo}>
                <input type="radio" name="unidad" value={u.codigo} checked={unidad === u.codigo} onChange={() => setUnidad(u.codigo)} />
                <span className="codigo">{u.codigo}</span>
                <span className="texto-auxiliar">{u.ubicacion}</span>
                <span className="badge badge--disponible">{u.estado === "prestada" ? "Libre en esas fechas" : "Disponible"}</span>
              </label>
            ))}
          </fieldset>
          <div className="modal__acciones">
            <button type="button" className="btn btn--secondary" onClick={onCerrar}>Cancelar</button>
            <button type="submit" className="btn btn--primary" disabled={!unidad}>Aprobar y asignar unidad</button>
          </div>
        </form>
      </div>
    </div>
  );
}
