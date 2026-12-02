# Informe funcional · Clutch

## 1. Descripción

Clutch es una red social para jugadores de Counter-Strike 2. Los usuarios publican sus jugadas con texto e imagen, dan me gusta, comentan y visitan los perfiles de otros jugadores. Los administradores gestionan usuarios, pueden dar de baja cualquier publicación y consultan estadísticas de uso.

## 2. Perfiles

| Perfil | Puede |
|---|---|
| Visitante | Registrarse e iniciar sesión |
| Usuario | Publicar, comentar y editar sus comentarios, dar y quitar me gusta, eliminar sus publicaciones, ver y editar su perfil, ver el perfil de otros usuarios |
| Administrador | Todo lo anterior, y además: eliminar cualquier publicación (también desde el perfil de otro usuario), gestionar usuarios y ver estadísticas |

## 3. Pantallas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Cargando | Todos |
| `/login` | Iniciar sesión | Sin sesión |
| `/registro` | Crear cuenta | Sin sesión |
| `/publicaciones` | Listado de publicaciones | Con sesión |
| `/publicaciones/:id` | Publicación y comentarios | Con sesión |
| `/mi-perfil` | Mi perfil | Con sesión |
| `/mi-perfil/editar` | Editar perfil | Con sesión |
| `/perfil/:usuario` | Perfil de otro usuario | Con sesión |
| `/dashboard/usuarios` | Gestión de usuarios | Administrador |
| `/dashboard/usuarios/nuevo` | Alta de usuario | Administrador |
| `/dashboard/estadisticas` | Estadísticas | Administrador |
| `/**` | Página no encontrada | Todos |

## 4. Funcionalidades

### 4.1 Pantalla de carga

Al abrir la aplicación, en cualquier dirección o al recargar, se muestra una pantalla de carga con un spinner mientras se valida el token guardado contra el back.

- Token válido: se muestra la página pedida (desde `/`, Publicaciones).
- Token vencido o ausente: va a Login.

### 4.2 Registro

| Campo | Regla |
|---|---|
| Nombre y apellido | Obligatorios, hasta 50 caracteres |
| Correo | Obligatorio, formato válido, no registrado (se verifica al salir del campo) |
| Nombre de usuario | Obligatorio, 3 a 20 caracteres (letras, números, punto y guion bajo), no registrado |
| Contraseña | Mínimo 8 caracteres, al menos una mayúscula y un número |
| Repetir contraseña | Debe coincidir |
| Fecha de nacimiento | Obligatoria, no futura |
| Descripción | Opcional, hasta 200 caracteres |
| Foto de perfil | Opcional, imagen de hasta 4 MB, con vista previa |

Cada campo muestra su error al tocarlo, y el correo y el usuario indican si están disponibles. Al registrarse, la sesión queda iniciada.

### 4.3 Login

- Se ingresa con nombre de usuario **o** correo, más la contraseña.
- Con credenciales incorrectas se muestra "Usuario o contraseña incorrectos".
- Si la cuenta está deshabilitada, se muestra "Tu cuenta está deshabilitada".
- La contraseña tiene un botón para mostrarla u ocultarla.

### 4.4 Sesión

- La sesión dura **60 segundos**.
- A los 30 segundos aparece un aviso con dos opciones: **Extender sesión** (renueva otros 60 segundos) o **Ahora no**.
- Si una petición responde que la sesión no es válida, la aplicación vuelve al login con un aviso.

### 4.5 Publicaciones

| Acción | Detalle |
|---|---|
| Ver listado | **Scroll infinito**: se cargan 10 y, al llegar al final, se agregan 10 más automáticamente, hasta "Llegaste al final" |
| Ordenar | Por fecha (por defecto) o por cantidad de me gusta |
| Publicar | Título, mensaje y una imagen opcional |
| Me gusta | Se da y se quita con el mismo botón; uno por usuario |
| Eliminar | El autor puede eliminar las suyas; el administrador, cualquiera. Pide confirmación y la quita de la lista sin perder la posición. |
| Abrir | El título o "N comentarios" llevan a la página de la publicación |
| Ver al autor | El nombre o la foto del autor llevan a su perfil |

Una publicación eliminada deja de verse junto con sus comentarios. La baja es lógica: el dato queda guardado, pero oculto.

### 4.6 Publicación y comentarios

- La publicación se muestra en grande y, debajo, sus comentarios, del más reciente al más antiguo.
- Se cargan 5 comentarios; **Cargar más** trae los siguientes debajo, sin perder los anteriores.
- Cualquier usuario puede comentar.
- El autor de un comentario puede editarlo; el comentario editado muestra "· editado".
- El nombre de quien comentó lleva a su perfil.

### 4.7 Mi perfil

Muestra:
- foto o iniciales, nombre, usuario, descripción, correo, fecha de nacimiento con la edad, antigüedad en la red y cantidad de publicaciones;
- las **últimas 3 publicaciones** del usuario, cada una con sus comentarios;
- el botón **Editar perfil**.

### 4.8 Editar perfil

| Se puede cambiar | No se puede cambiar |
|---|---|
| Nombre, apellido, fecha de nacimiento, descripción y foto | Correo, nombre de usuario, contraseña y perfil |

- El formulario se abre con los datos actuales y aplica las mismas reglas que el registro.
- Al guardar, los cambios se ven al instante en Mi perfil, en la barra y en las publicaciones del usuario.

### 4.9 Perfil de otro usuario

- Se abre al tocar el nombre o la foto de un usuario.
- Muestra sus datos públicos (foto, nombre, usuario, descripción, edad, antigüedad, cantidad de publicaciones) y sus **últimas 3 publicaciones** con sus comentarios. El correo no se muestra.
- Si quien mira es administrador, puede dar de baja esas publicaciones desde ahí.
- Cada visita al perfil de otro usuario queda registrada; abrir el propio perfil no cuenta.

### 4.10 Gestión de usuarios (administrador)

- Listado de todos los usuarios con perfil y estado.
- **Nuevo usuario:** el mismo formulario que el registro, con dos opciones de perfil (*Usuario* o *Administrador*).
- **Deshabilitar** (pide confirmación) y **Habilitar**. El usuario deshabilitado no puede ingresar y se le informa al intentarlo.
- El administrador no puede deshabilitar su propia cuenta.

### 4.11 Estadísticas (administrador)

Seis gráficos sobre un mismo período, elegido con fechas *desde* y *hasta* o con los atajos de 7, 30 y 90 días.

| Grupo | Gráfico | Tipo | Muestra |
|---|---|---|---|
| Contenido | Publicaciones por usuario | Torta | Cuántas publicó cada usuario |
| Contenido | Comentarios por día | Líneas | Comentarios realizados cada día |
| Contenido | Comentarios por publicación | Barras horizontales | Las 10 publicaciones con más comentarios |
| Actividad | Ingresos por usuario | Barras verticales | Cuántas veces inició sesión cada usuario |
| Actividad | Visitas a cada perfil | Barras horizontales | Visitas que recibió cada perfil por parte de otros usuarios |
| Actividad | Me gusta por día | Líneas | Me gusta otorgados cada día |

Cada gráfico tiene una tabla con los datos ("Ver datos").

### 4.12 Aplicación instalable (PWA)

La aplicación puede instalarse desde el navegador ("Instalar app") y abre sin conexión con los archivos guardados en caché.

## 5. Mensajes al usuario

- **Éxito y error:** modales, por ejemplo al crear la cuenta, al guardar el perfil o si falla una acción.
- **Confirmación:** modal antes de eliminar una publicación o deshabilitar un usuario.
- **Listas vacías:** mensaje con la acción sugerida, por ejemplo "Publicar mi primera jugada".
