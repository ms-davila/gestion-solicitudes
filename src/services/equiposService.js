// src/services/equiposService.js
import { CLAVES, leerColeccion, guardarColeccion } from './storageRepo';

export const equiposService = {
  listarEquipos() {
    return leerColeccion(CLAVES.EQUIPOS);
  },

  listarUnidades() {
    return leerColeccion(CLAVES.UNIDADES);
  },

  crearEquipo(equipo) {
    const equipos = this.listarEquipos();
    const nuevo = {
      ...equipo,
      id: equipo.id || `EQ-${Date.now()}`,
      accesorios: equipo.accesorios || [],
      condiciones: {
        diasMaximos: Number(equipo.condiciones?.diasMaximos || 3),
        requiereDocente: Boolean(equipo.condiciones?.requiereDocente),
        renovable: Boolean(equipo.condiciones?.renovable),
        penalidadDia: Number(equipo.condiciones?.penalidadDia || 10),
      },
    };
    guardarColeccion(CLAVES.EQUIPOS, [...equipos, nuevo]);
    return nuevo;
  },

  actualizarEquipo(id, cambios) {
    const equipos = this.listarEquipos();
    const idx = equipos.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Equipo no encontrado.');
    equipos[idx] = { ...equipos[idx], ...cambios };
    guardarColeccion(CLAVES.EQUIPOS, equipos);
    return equipos[idx];
  },

  eliminarEquipo(id) {
    const unidades = this.listarUnidades().filter((u) => u.equipoId === id && u.estado === 'prestada');
    if (unidades.length > 0) {
      throw new Error('No se puede eliminar un equipo con unidades actualmente prestadas.');
    }
    guardarColeccion(CLAVES.EQUIPOS, this.listarEquipos().filter((e) => e.id !== id));
    guardarColeccion(CLAVES.UNIDADES, this.listarUnidades().filter((u) => u.equipoId !== id));
  },

  agregarUnidad(unidad) {
    const unidades = this.listarUnidades();
    if (unidades.some((u) => u.codigo === unidad.codigo)) {
      throw new Error(`El código de inventario ${unidad.codigo} ya existe.`);
    }
    const nueva = {
      codigo: unidad.codigo.trim().toUpperCase(),
      equipoId: unidad.equipoId,
      ubicacion: unidad.ubicacion || 'Estante A1',
      estado: 'disponible',
      motivoEstado: 'Alta inicial en inventario',
    };
    guardarColeccion(CLAVES.UNIDADES, [...unidades, nueva]);
    return nueva;
  },

  cambiarEstadoUnidad(codigo, estado, motivoEstado = '') {
    const unidades = this.listarUnidades();
    const idx = unidades.findIndex((u) => u.codigo === codigo);
    if (idx === -1) throw new Error('Unidad no encontrada.');
    unidades[idx] = { ...unidades[idx], estado, motivoEstado };
    guardarColeccion(CLAVES.UNIDADES, unidades);
    return unidades[idx];
  },
};