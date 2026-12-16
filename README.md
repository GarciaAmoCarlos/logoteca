# Logoteca

Biblioteca curada de logotipos lista para incrustar en decks, HTML y documentos.

Ver `CLAUDE.md` y `docs/SPEC.md`.

## Web del catálogo

Web estática en `web/` (HTML, CSS y JS sin dependencias): es el stack más simple que cumple, porque solo lee `data/logos.json` y sirve los SVG.

- `node scripts/web-build.mjs` genera `web/dist/` con la web, el manifiesto, los SVG y los originales SVG de `inbox/` que cita el manifiesto (vista de revisión).
- Vercel construye con `vercel.json`. El acceso no pide contraseña: lo controla Vercel Authentication en los ajustes del proyecto (Settings, Deployment Protection), así que entran las cuentas con acceso al proyecto en Vercel y nadie más. No hay autenticación en el repo ni variable `LOGOTECA_CLAVE` que mantener.
- `noindex` en tres capas: `robots.txt`, metaetiqueta y cabecera `X-Robots-Tag`.
- "Pedir un logo" abre una issue de GitHub prerrellenada con la etiqueta `peticion`.
