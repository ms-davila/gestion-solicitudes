import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../api.js';

export default function useContadores() {
  const [datos, setDatos] = useState({});
  const { pathname } = useLocation();
  useEffect(() => {
    const controller = new AbortController();
    const cargar = () => api('/solicitudes/contadores', { signal: controller.signal })
      .then(setDatos).catch(() => { if (!controller.signal.aborted) setDatos({}); });
    cargar();
    window.addEventListener('solicitud-modificada', cargar);
    return () => {
      controller.abort();
      window.removeEventListener('solicitud-modificada', cargar);
    };
  }, [pathname]);
  return datos;
}
