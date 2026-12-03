// src/shared/RutaProtegida.jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAlmacen } from '../context/AlmacenContext';

export function RutaProtegida({ rolesPermitidos = [] }) {
  const { usuarioActual } = useAlmacen();
  const location = useLocation();

  if (!usuarioActual) {
    const nextUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${nextUrl}`} replace />;
  }

  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuarioActual.rol)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export function RutaPublicaSoloVisitante() {
  const { usuarioActual } = useAlmacen();

  if (usuarioActual) {
    return (
      <Navigate
        to={usuarioActual.rol === 'encargado' ? '/encargado/solicitudes' : '/catalogo'}
        replace
      />
    );
  }

  return <Outlet />;
}