# REVELADO

Editor de fotos con filtros dinámicos en tiempo real (exposición, color, viñeta, grano, etc.), 100% del lado del cliente — sin backend, sin API keys.

## Estructura

```
revelado/
├── index.html   # Estructura de la página
├── styles.css   # Estilos y tema visual
├── script.js    # Lógica de carga de imagen, filtros y descarga
└── README.md
```

## Uso local

Como usa `fetch`/módulos nativos del navegador (sin build), basta con abrir `index.html` directamente, o servirlo con cualquier servidor estático:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Desplegar en Cloudflare Pages

**Opción A — subir carpeta directamente:**
1. Ve a [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → pestaña **Pages** → **Upload assets**
2. Arrastra la carpeta completa (los 3 archivos: `index.html`, `styles.css`, `script.js`)
3. Deploy. Listo, tendrás una URL `tu-proyecto.pages.dev`

**Opción B — desde un repositorio de GitHub:**
1. Sube esta carpeta a un repo de GitHub
2. En Cloudflare: **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. Selecciona el repo. Framework preset: **None**. Build command: (vacío). Output directory: `/`
4. Deploy — cada push a la rama principal actualizará el sitio automáticamente

## Notas técnicas

- Los filtros (brillo, contraste, saturación, matiz, sepia, blanco y negro, desenfoque) se aplican con `ctx.filter` sobre un `<canvas>`.
- Temperatura, grano y viñeta se aplican como capas adicionales con `globalCompositeOperation`.
- La descarga exporta el canvas ya procesado como PNG.
- Las tipografías (Big Shoulders Display, Inter, IBM Plex Mono) se cargan desde Google Fonts vía `<link>` en `index.html`; si no hay conexión, el sitio sigue funcionando con las tipografías por defecto del sistema.
