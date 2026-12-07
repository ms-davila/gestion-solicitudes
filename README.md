# Almacén de Equipos — Frontend

## Tema 7 — Préstamos de equipos

**Curso:** Programación Web  
**Sección:** 652  
**Docente:** Juan Carlos Eduardo Romaina Acevedo

## Descripción

Aplicación web para la gestión de préstamos de equipos de laboratorio del Almacén H-102. Incluye interfaces diferenciadas para visitantes, estudiantes y encargados de almacén, conectadas mediante peticiones HTTP a la API REST del backend.

## Tecnologías utilizadas

- React 19
- Vite
- JavaScript (ES Modules)
- CSS
- React Router (`react-router-dom`)
- Lucide React (`lucide-react`)
- Context API & Fetch API

## Instalación y ejecución

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/ms-davila/gestion-solicitudes.git
   ```

2. Ingresar a la carpeta del proyecto:

   ```bash
   cd gestion-solicitudes
   ```

3. Instalar las dependencias:

   ```bash
   npm install
   ```

4. Configurar la variable de entorno (opcional en desarrollo local):

   Crea un archivo `.env` en la raíz si el backend corre en una URL distinta a `http://localhost:3005`:

   ```env
   VITE_API_URL=http://localhost:3005
   ```

5. Ejecutar la aplicación en modo desarrollo:

   ```bash
   npm run dev
   ```

6. Para generar la versión de producción:

   ```bash
   npm run build
   ```

7. Abrir la dirección que indique Vite en la terminal.

## Variables de entorno y despliegue

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL base de la API REST del backend (sin `/` final) | `http://localhost:3005` |

> Si se despliega en Vercel con rutas de `BrowserRouter`, incluir un archivo `vercel.json` con rewrite hacia `/index.html` para evitar errores 404 al recargar rutas internas.

## Funcionalidades

### Visitantes y cuentas
- Página de inicio con equipos destacados y búsqueda rápida.
- Catálogo público de equipos y detalle con disponibilidad por unidad.
- Registro de estudiantes (`@aloe.ulima.edu.pe`) y encargados (`@ulima.edu.pe`).
- Inicio de sesión con autenticación por token (`localStorage` / `sessionStorage`) y control de acceso por rol.

### Estudiantes
- Consulta del catálogo con filtros por categoría, disponibilidad y duración.
- Envío y retiro de solicitudes de préstamo.
- Consulta de calendario de ocupación en tiempo real.
- Reservas anticipadas, lista de espera, cancelación y conversión de reserva a solicitud.
- Visualización e impresión de constancias de entrega.
- Gestión de datos de perfil, resumen de préstamos y consulta del reglamento.

### Encargados de almacén
- Gestión de inventario: creación, edición y eliminación de equipos, registro de unidades y cambio de estado.
- Bandeja de solicitudes: verificación de disponibilidad en fechas, aprobación con asignación de unidad y rechazo.
- Registro de entregas con verificación de accesorios y generación de constancia.
- Seguimiento de préstamos vigentes, próximos a vencer, vencidos y renovaciones.
- Registro de devoluciones con cálculo automático de días de retraso y penalidades.
- Gestión de reservas registradas, lista de espera y cuentas de estudiantes (pagos y bloqueos).
- Tablero de indicadores del almacén, ranking de equipos más solicitados y manual del encargado.

## Estructura del proyecto

```text
public/
src/
├── assets/
├── components/
│   ├── catalogo/
│   ├── cuenta y registro/
│   ├── devoluciones/
│   ├── inventario/
│   └── reservas/
├── context/
│   └── AlmacenContext.jsx
├── data/
│   └── seed.json
├── pages/
│   ├── aprobacion y entrega/
│   ├── catalogo/
│   ├── cuenta y registro/
│   ├── devoluciones/
│   ├── hu4/
│   ├── hu7/
│   ├── inventario/
│   ├── manual/
│   └── reservas/
├── services/
│   ├── api.js
│   ├── equiposService.js
│   ├── reservasService.js
│   ├── solicitudesService.js
│   └── usuariosService.js
├── shared/
│   ├── RutaProtegida.jsx
│   └── ui/
├── styles/
│   ├── aprobacion y entrega/
│   ├── catalogo/
│   ├── cuenta y registro/
│   ├── devoluciones/
│   ├── reservas/
│   └── encargado-unificado.css
├── App.jsx
├── index.css
└── main.jsx
```

## Integrantes

| Apellidos y nombres | Código |
|---|---|
| Valeria Noemi Carpio Palacios | 20244899 |
| Mia Sunmy Davila Felix | 20246279 |
| Alonso Gabriel Canales Cardenas | 20240611 |
| Arteaga Hanco Mayte Fernanda | 20240267 |
| Gomez Carner Jimena Alexandra | 20241534 |
| Yamile Natalia Rebatta Campos | 20245828 |