// src/shared/ui/DialogoConfirmacion.jsx
import React from 'react';
import { Modal } from './index';

export function DialogoConfirmacion({
  abierto,
  titulo = 'Confirmar acción',
  mensaje,
  textoConfirmar = 'Confirmar',
  esDestructivo = true,
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      onCerrar={onCancelar}
      pie={
        <>
          <button type="button" className="btn btn-secundario" onClick={onCancelar}>
            Cancelar
          </button>
          <button
            type="button"
            className={`btn ${esDestructivo ? 'btn-peligro' : 'btn-primario'}`}
            onClick={() => {
              onConfirmar();
              onCancelar();
            }}
          >
            {textoConfirmar}
          </button>
        </>
      }
    >
      <p style={{ color: 'var(--color-texto-principal)', lineHeight: 1.6 }}>{mensaje}</p>
    </Modal>
  );
}