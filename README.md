# Un pequeño detalle, un gran mensaje

Experiencia digital interactiva preparada para acompañar un detalle físico el **10 de diciembre de 2026**, accesible mediante código QR desde el celular.

---

## Estructura del proyecto

```text
10DiciembreNota/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── assets/
│   └── music/
│       └── ambiental.mp3   <-- Colocar aquí la pista instrumental
└── README.md
```

---

## Cómo agregar la música de fondo

1. Consigue una pista instrumental suave, de piano o ambiental **libre de derechos o con licencia autorizada** (por ejemplo, desde Pixabay Music, Mixkit, Free Music Archive o YouTube Audio Library).
2. Renombra el archivo a `ambiental.mp3`.
3. Colócalo exactamente en la ruta:
   ```text
   assets/music/ambiental.mp3
   ```
4. La música comenzará automáticamente cuando la persona pulse el botón **«Descubrir mi detalle»** (respetando las políticas de reproducción automática de navegadores móviles) y podrá pausarse o reanudarse desde el botón flotante inferior derecho.

> **Nota:** Si todavía no colocas el archivo de audio, la página funciona con normalidad sin mostrar errores ni botones rotos.

---

## Cómo publicar la página gratis y obtener tu enlace público

### Opción 1: Netlify (la más rápida, sin instalar nada)

1. Crea una cuenta gratuita en [netlify.com](https://www.netlify.com/).
2. Entra a **Sites** y arrastra la carpeta completa `10DiciembreNota` dentro del recuadro de subida (*Drag and drop your site output folder here*).
3. En segundos tendrás una URL pública (`https://tu-nombre.netlify.app`).
4. Puedes personalizar el subdominio en **Site configuration > Change site name** (por ejemplo: `un-pequeno-detalle-2026.netlify.app`).

### Opción 2: GitHub Pages

1. Crea un repositorio nuevo en [github.com](https://github.com/) (por ejemplo, `un-pequeno-detalle`).
2. Sube todos los archivos y carpetas (`index.html`, `css/`, `js/`, `assets/`, `README.md`) manteniendo la misma estructura.
3. Ve a **Settings > Pages**.
4. En **Source**, selecciona `Deploy from a branch`, elige la rama `main` y la carpeta `/ (root)`, y haz clic en **Save**.
5. Después de 1 o 2 minutos, tu página quedará publicada en:
   `https://tu-usuario.github.io/un-pequeno-detalle/`

---

## Cómo crear el código QR

1. Una vez que hayas publicado la página y comprobado que abre correctamente desde tu celular, copia la **URL pública** (nunca uses direcciones locales como `localhost`).
2. Genera el código QR con esa URL (puedes usar un generador sin caducidad como QRCode Monkey, Canva o el propio navegador Chrome/Edge).
3. Antes de imprimir, **escanea el código QR con al menos dos teléfonos distintos** (Android y iPhone si es posible) para confirmar que abre la página, reproduce la música y revela la notita correctamente.

---

## Cómo actualizar textos o notitas

- **Textos de bienvenida, carta y cierre:** se encuentran en `index.html`.
- **Las 14 notitas sorpresa:** se encuentran en el arreglo `NOTES` al inicio de `js/app.js`.
- **Colores y tipografías:** definidos en las variables `:root` al inicio de `css/styles.css`.
