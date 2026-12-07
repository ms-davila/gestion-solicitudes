import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAlmacen } from "../../context/AlmacenContext";
import { Campo } from "../../shared/ui";
import { DialogoConfirmacion } from "../../shared/ui/DialogoConfirmacion";

const CATEGORIAS = ["Medición", "Audiovisual", "Robótica", "Cómputo", "Redes", "Lab. de física", "Electrónica"];

export default function EquipoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { equipos, acciones } = useAlmacen();
  const existente = id ? equipos.find((e) => e.id === id) : null;

  const [form, setForm] = useState({
    nombre: existente?.nombre || "",
    categoria: existente?.categoria || "Medición",
    marca: existente?.marca || "",
    modelo: existente?.modelo || "",
    descripcion: existente?.descripcion || "",
    imagenUrl: existente?.imagenUrl || "",
    diasMaximos: existente?.condiciones?.diasMaximos || 7,
    requiereDocente: Boolean(existente?.condiciones?.requiereDocente),
    renovable: existente?.condiciones?.renovable ?? true,
    penalidadDia: existente?.condiciones?.penalidadDia || 15,
  });

  const [accesorios, setAccesorios] = useState(existente?.accesorios || ["Manual de usuario", "Cable de poder"]);
  const [nuevoAcc, setNuevoAcc] = useState("");
  const [errores, setErrores] = useState({});
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);

  useEffect(() => {
    if (!existente) return;
    setForm({
      nombre: existente.nombre || "",
      categoria: existente.categoria || "Medición",
      marca: existente.marca || "",
      modelo: existente.modelo || "",
      descripcion: existente.descripcion || "",
      imagenUrl: existente.imagenUrl || "",
      diasMaximos: existente.condiciones?.diasMaximos || 7,
      requiereDocente: Boolean(existente.condiciones?.requiereDocente),
      renovable: existente.condiciones?.renovable ?? true,
      penalidadDia: existente.condiciones?.penalidadDia || 15,
    });
    setAccesorios(existente.accesorios || []);
  }, [existente]);

  const validar = () => {
    const err = {};
    if (!form.nombre.trim()) err.nombre = "El nombre del equipo es obligatorio.";
    if (!form.marca.trim()) err.marca = "La marca es obligatoria.";
    if (!form.modelo.trim()) err.modelo = "El modelo es obligatorio.";
    if (!form.descripcion.trim() || form.descripcion.length > 400) err.descripcion = "Ingresa una descripción (máx. 400 caracteres).";
    const duplicado = equipos.some(
      (e) => e.id !== existente?.id && e.marca.toLowerCase() === form.marca.trim().toLowerCase() && e.modelo.toLowerCase() === form.modelo.trim().toLowerCase()
    );
    if (duplicado) err.modelo = "Ya existe un equipo con esta marca y modelo.";
    setErrores(err);
    return Object.keys(err).length === 0;
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    const payload = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      descripcion: form.descripcion.trim(),
      imagenUrl: form.imagenUrl.trim(),
      accesorios,
      condiciones: {
        diasMaximos: Number(form.diasMaximos) || 7,
        requiereDocente: form.requiereDocente,
        renovable: form.renovable,
        penalidadDia: Number(form.penalidadDia) || 10,
      },
    };

    try {
      if (existente) {
        await acciones.actualizarEquipo(existente.id, payload);
        navigate("/encargado/inventario/" + existente.id);
      } else {
        const creado = await acciones.crearEquipo(payload);
        navigate("/encargado/inventario/" + creado.id);
      }
    } catch (err) {
      acciones.notificar(err.message, 'error');
    }
  };

  const agregarAccesorio = () => {
    if (!nuevoAcc.trim()) return;
    setAccesorios((prev) => [...prev, nuevoAcc.trim()]);
    setNuevoAcc("");
  };

  const estiloInput = { width: "100%", minHeight: "40px", padding: "8px 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", background: "var(--color-superficie)" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ fontSize: "0.85rem", color: "var(--color-texto-secundario)" }}>
        <Link to="/encargado/inventario" style={{ color: "var(--color-primario)" }}>Inventario</Link> / {existente ? existente.nombre : "Nuevo equipo"}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>{existente ? "Editar equipo" : "Nuevo equipo"}</h1>
        {existente && (
          <button type="button" className="btn btn-peligro" onClick={() => setConfirmarEliminar(true)}>
            Eliminar equipo
          </button>
        )}
      </div>

      <form onSubmit={guardar} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "24px", alignItems: "start" }} className="grid-dos-columnas">
        <div style={{ background: "var(--color-superficie)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", padding: "24px" }}>
          <Campo label="Nombre del equipo" obligatorio error={errores.nombre}>
            <input type="text" style={estiloInput} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </Campo>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }} className="grid-dos-columnas">
            <Campo label="Categoría" obligatorio>
              <select style={estiloInput} value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Campo>
            <Campo label="Marca" obligatorio error={errores.marca}>
              <input type="text" style={estiloInput} value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} />
            </Campo>
            <Campo label="Modelo" obligatorio error={errores.modelo}>
              <input type="text" style={estiloInput} value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} />
            </Campo>
          </div>

          <Campo label="Descripción (máx. 400 caracteres)" obligatorio error={errores.descripcion}>
            <textarea rows={4} style={estiloInput} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
          </Campo>

          <div style={{ marginTop: "8px" }}>
            <label style={{ fontWeight: 600, fontSize: "0.9rem", display: "block", marginBottom: "8px" }}>Accesorios incluidos</label>
            <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
              <input type="text" style={estiloInput} placeholder="Nombre del accesorio" value={nuevoAcc} onChange={(e) => setNuevoAcc(e.target.value)} />
              <button type="button" className="btn btn-secundario" onClick={agregarAccesorio}>Agregar</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {accesorios.map((acc, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)" }}>
                  <span>{acc}</span>
                  <button type="button" style={{ background: "none", border: "none", color: "var(--color-vencido)", cursor: "pointer", fontWeight: 600 }} onClick={() => setAccesorios((prev) => prev.filter((_, i) => i !== idx))}>
                    Quitar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ background: "var(--color-superficie)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", padding: "24px" }}>
            <Campo label="Fotografía del equipo">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={estiloInput}
                onChange={(e) => {
                  const archivo = e.target.files?.[0];

                  if (!archivo) return;

                  if (!["image/jpeg", "image/png", "image/webp"].includes(archivo.type)) {
                    acciones.notificar("Selecciona una imagen JPG, PNG o WEBP.", "error");
                    return;
                  }

                  if (archivo.size > 1024 * 1024) {
                    acciones.notificar("La imagen no debe superar 1 MB.", "error");
                    return;
                  }

                  const lector = new FileReader();

                  lector.onload = () => {
                    setForm((prev) => ({
                      ...prev,
                      imagenUrl: lector.result
                    }));
                  };

                  lector.readAsDataURL(archivo);
                }}
              />
            </Campo>
            <Campo label="O URL/ruta de imagen (opcional)">
              <input
                type="text"
                style={estiloInput}
                placeholder="/imagenes/equipo.webp o https://..."
                value={form.imagenUrl.startsWith("data:") ? "" : form.imagenUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, imagenUrl: e.target.value }))}
              />
            </Campo>
            {form.imagenUrl && (
              <img src={form.imagenUrl.replace(/^\/public/, "")} alt="Vista previa" style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "var(--radio)", border: "1px solid var(--color-borde)" }} />
            )}
          </div>

          <div style={{ background: "var(--color-superficie)", border: "1px solid var(--color-borde)", borderRadius: "var(--radio)", padding: "24px" }}>
            <h3 style={{ marginBottom: "14px", fontSize: "1rem" }}>Condiciones iniciales</h3>
            <Campo label="Duración máxima (días)">
              <input type="number" min={1} max={30} style={estiloInput} value={form.diasMaximos} onChange={(e) => setForm({ ...form, diasMaximos: e.target.value })} />
            </Campo>
            <Campo label="Penalidad por día (S/)">
              <input type="number" min={0} style={estiloInput} value={form.penalidadDia} onChange={(e) => setForm({ ...form, penalidadDia: e.target.value })} />
            </Campo>
            <label style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", cursor: "pointer" }}>
              <input type="checkbox" checked={form.requiereDocente} onChange={(e) => setForm({ ...form, requiereDocente: e.target.checked })} />
              <span>Requiere autorización del docente</span>
            </label>
            <label style={{ display: "flex", gap: "8px", alignItems: "center", cursor: "pointer" }}>
              <input type="checkbox" checked={form.renovable} onChange={(e) => setForm({ ...form, renovable: e.target.checked })} />
              <span>Admite renovación</span>
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <Link to="/encargado/inventario" className="btn btn-secundario">Cancelar</Link>
            <button type="submit" className="btn btn-primario">Guardar equipo</button>
          </div>
        </div>
      </form>

      <DialogoConfirmacion
        abierto={confirmarEliminar}
        titulo="Eliminar equipo"
        mensaje={"¿Seguro que deseas eliminar «" + (existente?.nombre || "") + "» y todas sus unidades del catálogo e inventario?"}
        textoConfirmar="Sí, eliminar"
        onCancelar={() => setConfirmarEliminar(false)}
        onConfirmar={async () => {
          try {
            await acciones.eliminarEquipo(existente.id);
            navigate("/encargado/inventario");
          } catch (err) {
            acciones.notificar(err.message, 'error');
          }
        }}
      />
    </div>
  );
}
