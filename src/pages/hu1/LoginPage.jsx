// src/pages/hu1/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAlmacen } from '../../context/AlmacenContext';
import { Campo } from '../../shared/ui';

export function LoginPage() {
  const { acciones } = useAlmacen();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');

  const manejarSubmit = (e) => {
    e.preventDefault();
    setErrorGeneral('');
    try {
      const usuario = acciones.login(correo, clave);
      const next = searchParams.get('next');
      if (next) {
        navigate(decodeURIComponent(next), { replace: true });
      } else {
        navigate(usuario.rol === 'encargado' ? '/encargado/solicitudes' : '/catalogo', { replace: true });
      }
    } catch (err) {
      setErrorGeneral(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '40px auto', backgroundColor: 'var(--color-superficie)', padding: '24px', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }}>
      <h2 style={{ marginBottom: '16px' }}>Iniciar sesión</h2>
      {errorGeneral && (
        <div style={{ padding: '12px', marginBottom: '16px', backgroundColor: 'var(--color-vencido-suave)', color: 'var(--color-vencido)', borderRadius: 'var(--radio)' }}>
          {errorGeneral}
        </div>
      )}
      <form onSubmit={manejarSubmit}>
        <Campo label="Correo institucional" obligatorio>
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required style={{ minHeight: '40px', padding: '0 12px', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }} />
        </Campo>
        <Campo label="Contraseña" obligatorio>
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} required style={{ minHeight: '40px', padding: '0 12px', border: '1px solid var(--color-borde)', borderRadius: 'var(--radio)' }} />
        </Campo>
        <button type="submit" className="btn btn-primario" style={{ width: '100%' }}>Ingresar</button>
      </form>
      <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
        <Link to="/crear-cuenta">Crear cuenta</Link>
      </div>
    </div>
  );
}