import { useEffect } from "react";
import "../../styles/inventario/inventario.css";

const LEGACY_SCRIPTS = [
  "/legacy/js/data.js",
  "/legacy/js/storage.js",
  "/legacy/js/inventory.js",
  "/legacy/js/app.js",
];

export default function Inventario() {
  useEffect(() => {
    let cancelado = false;
    const original = document.addEventListener;
    const registrados = [];

    (async () => {
      try {
        const textos = await Promise.all(
          LEGACY_SCRIPTS.map(async (src) => {
            const respuesta = await fetch(src);
            if (!respuesta.ok) throw new Error("No se pudo cargar " + src);
            return respuesta.text();
          })
        );

        if (cancelado) return;

        document.addEventListener = function (tipo, fn, opciones) {
          registrados.push([tipo, fn, opciones]);
          return original.call(this, tipo, fn, opciones);
        };

        try {
          new Function(textos.join("\n;\n"))();
        } finally {
          document.addEventListener = original;
        }
      } catch (error) {
        console.error(error);
        const node = document.getElementById("avisos");
        if (node) node.textContent = "No se pudo iniciar el módulo de inventario.";
      }
    })();

    return () => {
      cancelado = true;
      document.addEventListener = original;
      registrados.forEach(([tipo, fn, opciones]) => {
        document.removeEventListener(tipo, fn, opciones);
      });
    };
  }, []);

  return (
    <div className="pagina-inventario">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", position: "relative" }}>
        <form
          className="buscador"
          id="busqueda-general"
          autoComplete="off"
          onSubmit={(e) => e.preventDefault()}
          style={{ position: "relative", top: "auto", left: "auto", width: "360px", maxWidth: "100%" }}
        >
          <input type="search" id="q-general" placeholder="Buscar por código: INV-OSC-0042" aria-label="Buscar por código de inventario" />
          <div className="sugerencias" id="sugerencias" hidden />
        </form>
        <button id="restaurar" type="button" className="btn btn-secundario">Restaurar datos</button>
      </div>
      <div id="vista" />
      <div id="modal" />
      <div id="avisos" />
    </div>
  );
}
