# 🎂 Cumples de Clase — Botes y Asistencia

Aplicación web estática, ligera y 100% *mobile-first* para organizar los cumpleaños y botes de regalo de una clase escolar. Pensada para abrirse directamente desde el grupo de WhatsApp, alojada gratis en **GitHub Pages** y protegida con **Supabase** (RLS estricto + funciones RPC).

## 🔒 Seguridad y privacidad

- **Acceso directo bloqueado**: Row Level Security (RLS) está activado y todos los permisos directos (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) están revocados para el rol público `anon`.
- **Solo vía RPC (`SECURITY DEFINER`)**: Toda lectura o escritura pasa por funciones en PostgreSQL que exigen el **código secreto de la clase** (`p_pin`).
- **Clases aisladas**: cada código es una clase distinta. Los datos de una clase nunca se ven ni se modifican desde otra.
- **Privacidad de menores**: Solo se pide el *nombre e inicial del apellido* (ej. `Leo M.`), sin apellidos completos ni correos electrónicos.

---

## 🚀 Guía rápida de puesta en marcha

### Paso 1: Crear el proyecto en Supabase

1. Entra en [supabase.com](https://supabase.com) y crea un proyecto gratuito.
2. En el menú izquierdo, abre **SQL Editor** → **New query**.
3. Abre el archivo `supabase_setup.sql` de este repositorio y copia todo su contenido.
4. Pega el script en el SQL Editor y pulsa **Run**. Es seguro ejecutarlo varias veces.
   - Las clases **no se crean en el SQL**: se crean desde la propia app (ver [Crear una clase](#crear-una-clase)).
   - Si ya tenías la versión anterior de una sola clase, el script convierte automáticamente tu código actual (por ejemplo `CLASE2026`) en la primera clase y conserva todos sus cumpleaños.

### Paso 2: Obtener `SUPABASE_URL` y `SUPABASE_ANON_KEY`

1. En tu proyecto de Supabase, ve a **Project Settings** (icono de engranaje abajo a la izquierda) → **API**.
2. Copia:
   - **Project URL** (`https://xxxxx.supabase.co`).
   - **Project API keys → `anon` `public`**.
3. Abre el archivo `config.js` y pega ambos valores:

```js
window.APP_CONFIG = {
  SUPABASE_URL: 'https://tu-proyecto.supabase.co',
  SUPABASE_ANON_KEY: 'tu-clave-anon-publica'
};
```

> **Nota**: La `anon key` está diseñada para ser pública en el navegador; la seguridad real reside en que todas las tablas tienen RLS bloqueado y solo las funciones RPC con un código de clase válido pueden operar sobre ellas.

### Paso 3: Desplegar en GitHub Pages

1. Sube todos los archivos (`index.html`, `styles.css`, `app.js`, `config.js`, `supabase_setup.sql`, `README.md`) a un repositorio en GitHub.
2. En tu repositorio, ve a **Settings** → **Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. Selecciona la rama `main` (carpeta `/ (root)`) y pulsa **Save**.
5. En 1–2 minutos tendrás tu enlace listo (`https://tu-usuario.github.io/nombre-repo/`).

### Enlace directo para las familias (sin teclear el código)

Comparte en el grupo de WhatsApp este enlace, con el código de la clase después de `#codigo=`:

```
https://tu-usuario.github.io/nombre-repo/#codigo=MI-CLASE-2026
```

Al abrirlo, la app lee el código, lo oculta de la barra de direcciones y solo pide el nombre de su peque y el suyo. Cualquiera que tenga el enlace puede entrar, así que compártelo solo en el grupo privado.

Cada clase tiene su propio código y, por tanto, su propio enlace. Todas las clases usan la misma web.

### Crear una clase

- Entra con un código que todavía no existe y la app te preguntará si quieres crear esa clase. Si aceptas, se crea vacía y entras directamente.
- Lo mismo ocurre con el enlace `#codigo=`: si el código no existe, la app pide confirmación antes de crear la clase.
- El código debe tener entre **6 y 60 caracteres**. Elige uno difícil de adivinar (ej. `Clase3B-Otono-7392`), porque quien lo conozca puede entrar.
- Un móvil recuerda **una sola clase a la vez**. Para cambiar de clase, abre el enlace de la otra clase o introduce su código.

---

## 📱 Qué puede hacer la app

### Pestaña "Cumples"
- **Selector de cumpleaños**: pulsa el selector para abrir la lista de cumpleaños, con pestañas **Próximos** y **Pasados**, buscador por nombre y cabeceras por mes. Cada fiesta aparece una vez, con todos los cumpleañeros (ej. `Leo M., Mateo G. y Sofía R. · 15 may (Activo)`).
- **Resumen**: fecha, importe del bote, lugar/notas y el encargado de cada bote con su icono de **Copiar teléfono**.
- **Progreso**: barra y contadores (apuntados, a la fiesta, con regalo, recaudado). En fiestas conjuntas suman todos los botes.
- **Apuntar a mi peque**: desde la tarjeta del cumpleaños, confirma si va a la fiesta y, por cada cumpleañero, si participa en el regalo y si ya ha hecho el Bizum.
- **Lista de la clase**:
  - Filtro rápido **Todos** / **Bizum pendiente**.
  - Marcar o desmarcar el Bizum con un botón (se guarda quién lo marcó).
  - En fiestas conjuntas, cada niño aparece una vez con una línea por cumpleañero.
  - **Quitar** a un peque de la lista (en fiesta conjunta, se quita de todos sus cumpleaños).
  - **Copiar lista**: copia la lista de participantes para pegarla en WhatsApp.
- **Editar**: cambia nombre, encargado, teléfono, importe y fecha/notas. Desde ahí también puedes **añadir** o **quitar** cumpleañeros de la fiesta, o **borrar** la fiesta entera.
- **+ Nuevo cumple**: alta de un cumpleaños. Con **+ Añadir otro cumpleañero** se crea una fiesta conjunta compartiendo fecha y notas.

### Pestaña "Mi peque"
- Resumen de **todos** los cumpleaños de tu peque en la clase.
- Cuántos Bizums le faltan y el total a pagar.
- Al abrir la app, si hay Bizums pendientes, aparece un aviso centrado con acceso directo a esta pestaña.

### Otros detalles
- **Idioma**: botón ES / EN arriba a la derecha (se recuerda en el móvil).
- **Actualización automática**: los datos se refrescan cada 30 segundos y al volver a la app.
- **Sin cuentas**: solo hacen falta el código de la clase y el perfil (nombre de tu peque y el tuyo) guardado en el móvil.

### Notas de seguridad
- Cualquier familia con el código puede dar de alta cumpleaños, apuntar a su peque y marcar Bizums. Es un modelo de **confianza** pensado para un grupo privado.
- **Crear clases**: cualquiera que tenga la dirección de la web puede crear clases vacías escribiendo un código nuevo. No puede ver ni tocar los datos de otras clases, pero no hay límite de clases creadas.
- **Editar o borrar la fiesta entera**: solo la familia que la creó.
- **Quitar un cumpleañero**: solo la familia que lo añadió.
- **Quitar a un peque de la lista**: solo la familia que lo apuntó.
- Los registros sin autor guardado (anteriores a estas reglas) no se pueden editar ni quitar desde la app.
- La identidad es el nombre de encargado que cada familia pone en su perfil, sin contraseña.

### Limitaciones actuales
- **Un solo peque por familia**: el perfil guardado en el móvil contiene un único peque. Si una familia tiene hijos en varias clases, deberá usar el enlace de cada clase.
- **Una clase por móvil a la vez**: al abrir el enlace de otra clase, el móvil cambia a esa clase.
- Si cambias el código de una clase, los móviles con el antiguo verán "Esta clase no existe" (ver abajo).

---

## 🛠️ Cómo cambiar el código de una clase

Desde el **SQL Editor** de Supabase puedes cambiarlo en cualquier momento:

```sql
UPDATE public.classes SET code = 'NUEVO_CODIGO' WHERE code = 'CODIGO_ANTIGUO';
```

Para ver las clases que existen:

```sql
SELECT code, created_at FROM public.classes;
```

Los móviles con el código antiguo volverán a la pantalla de bloqueo. Ten en cuenta que el código antiguo queda libre: quien lo conozca podría crear una clase vacía con él (sus datos antiguos no se verían, porque siguen asociados al código nuevo).
