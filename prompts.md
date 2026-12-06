# Registro de prompts de IA
## Proyecto: Almacén de Equipos

Este archivo documenta las instrucciones utilizadas
para apoyar el desarrollo del frontend con React y Vite,
así como su integración con la API REST del backend.

## 1. Unificación de estilos

### Prompt
Revisa los estilos CSS del proyecto y unifica
los colores y las tipografías según el mockup.

Centraliza las variables globales en src/index.css.
Utiliza Barlow como tipografía principal y
Roboto Mono para fechas y códigos.

Mantén los estilos específicos de cada historia
sin modificar su funcionalidad.

### Resultado
Se definieron variables compartidas de colores
y tipografías en index.css.

## 2. Cabecera compartida del estudiante

### Prompt
Crea un componente reutilizable HeaderEstudiante
para las pantallas del estudiante.

Debe incluir logo, navegación, búsqueda y perfil.
Utiliza React Router y los datos del usuario
autenticado. Evita duplicar el JSX.

### Resultado
Se creó un componente compartido para reutilizar
la cabecera entre pantallas.

## 3. Navegación del encargado

### Prompt
Unifica la barra lateral del encargado usando
un solo componente React.

Conserva las rutas existentes y elimina las
opciones que no se utilizan.

Los contadores deben obtenerse de los datos
simulados y no escribirse directamente en el JSX.

### Resultado
Se utilizó un menú lateral compartido con las
opciones y los contadores del encargado.

Posteriormente, los contadores se integraron
con los datos dinámicos obtenidos desde el backend
mediante AlmacenContext.jsx.

## 4. Cabecera compartida del encargado

### Prompt
Unifica la cabecera superior de Inventario,
Aprobación y entrega, Devoluciones y Usuarios.

Conserva el buscador, los datos de sesión,
el contador de solicitudes pendientes y el botón
para cerrar sesión.

Utiliza las variables globales de diseño.

### Resultado
Se creó HeaderEncargado como componente reutilizable.

## 5. Corrección de errores de integración

### Prompt
Revisa los errores producidos después de
renombrar las carpetas del proyecto.

Actualiza las rutas de importación sin modificar
las rutas públicas de React Router.

### Resultado
Se corrigieron referencias antiguas a carpetas
de páginas y estilos.

## 6. Integración con la API REST

### Prompt
Conecta el frontend con la API REST desarrollada
en Node.js y Express.

Centraliza las peticiones HTTP utilizando fetch
y configura la dirección del backend mediante
la variable de entorno VITE_API_URL.

Separa las operaciones de usuarios, equipos,
solicitudes y reservas en servicios independientes.

### Resultado
Se implementó api.js como cliente HTTP compartido
y se incorporaron los siguientes servicios:

- usuariosService.js
- equiposService.js
- solicitudesService.js
- reservasService.js

Los servicios permiten consultar y actualizar
los datos almacenados en PostgreSQL a través
del backend.

## 7. Centralización de datos dinámicos

### Prompt
Centraliza los datos compartidos de las historias
de usuario mediante React Context.

Utiliza useState, useEffect y funciones asíncronas
para consultar los equipos, unidades, solicitudes,
reservas y usuarios desde el backend.

Actualiza los datos después de realizar operaciones
para mantener sincronizadas las interfaces.

### Resultado
Se implementó AlmacenContext.jsx para centralizar
la información y las operaciones del sistema.

Se incorporó la función recargarTodo para actualizar
los datos y los contadores después de realizar
operaciones en el backend.

## 8. Autenticación y gestión de sesión

### Prompt
Integra el inicio de sesión del frontend con
el servicio de autenticación del backend.

Utiliza el token recibido para realizar peticiones
a las rutas protegidas.

Conserva la opción Recordarme y diferencia
el almacenamiento de la sesión según
la opción seleccionada por el usuario.

### Resultado
Se integró UsuarioContext.jsx con AlmacenContext.jsx
y el servicio de usuarios.

Se incorporó el envío del token mediante
el encabezado Authorization.

Se utilizó localStorage o sessionStorage
para conservar la sesión según la opción Recordarme.

## 9. Integración de solicitudes y reservas

### Prompt
Integra las solicitudes de préstamo y las reservas
anticipadas con los servicios del backend.

Normaliza las fechas y los estados recibidos
para mostrarlos correctamente en las interfaces.

Mantén actualizada la información de las reservas
confirmadas, completadas y en lista de espera.

### Resultado
Se incorporó la normalización de fechas y estados
en AlmacenContext.jsx.

Se integraron las solicitudes y reservas para
facilitar su consulta y actualización desde
las interfaces del estudiante y del encargado.

## 10. Mejoras en el inicio de sesión

### Prompt
Agrega un botón para mostrar y ocultar
la contraseña en Login.jsx.

Utiliza useState para controlar la visibilidad
de la contraseña y los iconos Eye y EyeOff
de lucide-react.

Mantén las validaciones y la lógica de
autenticación existentes.

### Resultado
Se incorporó un botón que permite alternar
la visibilidad de la contraseña mediante
dos iconos del mismo diseño.

## 11. Ajuste de la cabecera del encargado

### Prompt
Elimina la etiqueta amarilla PANEL DEL ENCARGADO
de la cabecera superior.

Conserva el nombre Almacén de Equipos,
la navegación y las demás funcionalidades.

No modifiques las rutas ni la lógica del backend.

### Resultado
Se eliminó la etiqueta del encabezado compartido
sin modificar las demás funcionalidades del panel.

## Herramientas de inteligencia artificial utilizadas

- Herramienta: ChatGPT.
- Modelo utilizado: [Completar según el modelo utilizado].

## Tareas realizadas con inteligencia artificial

- Unificación de estilos y componentes.
- Reutilización de cabeceras y menús.
- Corrección de errores de importación.
- Integración del frontend con la API REST.
- Gestión de datos dinámicos mediante React Context.
- Integración de la autenticación y gestión de sesión.
- Integración de solicitudes y reservas.
- Mejoras de interfaz y usabilidad.

## Conclusiones sobre el uso de inteligencia artificial

### Aspectos positivos

- Facilitó la reutilización de componentes React.
- Permitió mantener un diseño visual uniforme.
- Agilizó la identificación y corrección de errores.
- Facilitó la comunicación con el backend.
- Ayudó a comprender el manejo de estados,
  contextos y peticiones asíncronas.
- Permitió reducir el tiempo de desarrollo.

### Aspectos negativos

- Algunas respuestas requirieron modificaciones
  para adaptarse a la estructura del proyecto.
- Algunas soluciones podían afectar otras historias
  al modificar componentes compartidos.
- Las respuestas no siempre consideraban todas
  las reglas de negocio del sistema.
- El código generado requirió revisión manual
  para evitar errores de integración.
- El uso excesivo de IA puede dificultar
  la comprensión del código implementado.

### Conclusión general

La inteligencia artificial fue utilizada como
herramienta de apoyo durante el desarrollo
del frontend y su integración con el backend.

Su utilización permitió agilizar el desarrollo,
mejorar la organización del código y facilitar
la corrección de errores.

Sin embargo, es necesario revisar, comprender,
adaptar y verificar las soluciones propuestas
para garantizar que cumplan con los requisitos
del proyecto.