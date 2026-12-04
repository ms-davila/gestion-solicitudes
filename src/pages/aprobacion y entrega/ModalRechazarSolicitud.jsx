import React, { useState } from "react";

export default function ModalRechazarSolicitud({ onCerrar, onConfirmar }) {
  const [motivo, setMotivo] = useState("Sin unidades disponibles");
  const [detalle, setDetalle] = useState("");
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__fondo" onClick={onCerrar} />
      <div className="modal__caja">
        <h2 className="modal__titulo">Rechazar solicitud</h2>
        <form onSubmit={(e) => { e.preventDefault(); onConfirmar(motivo + (detalle ? ": " + detalle : "")); }}>
          <div className="campo">
            <label className="campo__etiqueta">Motivo</label>
            <select className="campo__input" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
              <option>Sin unidades disponibles</option>
              <option>Falta autorización del docente</option>
              <option>Penalidad pendiente</option>
              <option>Otro</option>
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta">Detalle</label>
            <textarea className="campo__input" rows={4} value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Explica al estudiante el motivo..." />
          </div>
          <div className="modal__acciones">
            <button type="button" className="btn btn--secondary" onClick={onCerrar}>Cancelar</button>
            <button type="submit" className="btn btn--destructive">Rechazar solicitud</button>
          </div>
        </form>
      </div>
    </div>
  );
}
