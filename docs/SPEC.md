# Especificación de la Logoteca

Versión 1, 14 de diciembre de 2026.

## 1. Para qué existe

Carlos prepara presentaciones, webs, dashboards y documentos comerciales sobre medios y publicidad. Cuando aparece una empresa, quiere su logotipo real, en la versión correcta para el fondo: color, blanco sobre oscuro o negro sobre claro. Hoy lo busca a mano cada vez.

La Logoteca resuelve eso una sola vez: un catálogo curado, con cada marca en sus variantes, listo para incrustar.

## 2. Quién usa los logos

| Consumidor | Cómo los usa | Qué necesita |
|---|---|---|
| Claude al generar decks, HTML y documentos | Lee `data/logos.json`, elige variante según el fondo e incrusta el SVG en línea. En PowerPoint, PNG | SVG pequeños, limpios y sin ids que choquen entre sí |
| Webs y documentos publicados fuera | Enlazan una URL estable | Publicación en Cloudinary (fase 2) |
| Carlos y sus compañeros | Navegan, buscan, copian y descargan | La web de catálogo |

El manifiesto es el producto. La web es una vista del manifiesto.

## 3. Modelo de datos

`data/logos.json` es una lista de marcas. El ejemplo muestra la forma, no datos reales:

```json
{
  "id": "marca-ejemplo",
  "nombre": "Marca Ejemplo",
  "alias": ["Ejemplo", "Marca Ejemplo TV"],
  "dominio": "ejemplo.com",
  "matriz": "grupo-ejemplo",
  "roles": ["medio"],
  "sector": "Televisión",
  "pais": "ES",
  "estado": "revision",
  "variantes": [
    {
      "fichero": "logos/marca-ejemplo/marca-ejemplo--logo-color.svg",
      "tipo": "logo",
      "color": "color",
      "fondo": "claro",
      "origen": "oficial",
      "fuente": "web_oficial",
      "fuente_url": "https://www.ejemplo.com/prensa",
      "proporcion": 3.2,
      "bytes": 2140
    }
  ],
  "notas": "",
  "actualizado": "2026-12-14"
}
```

- `matriz`: id de la marca madre, o `null`. Así se agrupan marcas y submarcas (un grupo y sus canales, una plataforma y sus productos).
- `roles`: uno o varios de `medio`, `plataforma`, `competidor`, `anunciante`. Una empresa puede tener varios, por eso no son carpetas.
- `sector`: lista cerrada que propondrás en el inventario y validará Carlos. Para anunciantes, usa la clasificación sectorial de InfoAdex.
- `estado`: `pendiente`, `revision`, `aprobado` o `sin_fuente`.
- `fondo`: sobre qué fondo se usa esa variante, `claro` u `oscuro`.
- `origen`: `oficial` (publicada por la marca) o `derivada` (generada aquí a partir de una oficial).
- `fuente`: `base_carlos`, `web_oficial`, `kit_prensa`, `wikimedia`, `simple_icons`, `agregador` o `vectorizado`.

Las carpetas de `logos/` son planas, una por marca. Sector, rol y matriz viven solo en el manifiesto, porque cambian.

Crea también `data/logos.schema.json` y haz que `scripts/validar` compruebe el manifiesto contra él.

## 4. Fuentes, por orden

Todas gratuitas. Prueba en este orden y para en la primera que dé un fichero válido:

1. **Base de Carlos** (`inbox/base-carlos/`). Es el punto de partida.
2. **Web oficial de la marca**: el SVG de la cabecera o del pie, y su sala de prensa o centro de marca. Los kits oficiales suelen traer versión positiva y negativa: es la mejor fuente para la variante que falte.
3. **Wikimedia Commons**, por su API. Útil sobre todo para cadenas de televisión y medios sin web propia. Anota la URL de la página del fichero.
4. **Simple Icons** (paquete npm `simple-icons`, licencia CC0), solo para símbolos de una tinta de marcas globales.
5. **Agregadores de logos** (worldvectorlogo, seeklogo y similares). Solo si lo anterior falla. Marca `fuente: agregador`, compara con la web oficial y deja la duda anotada para Carlos.
6. **Vectorizar** con potrace (una tinta) o vtracer (color) desde el mejor raster oficial. Último recurso. Marca `fuente: vectorizado` y guarda el raster original en `inbox/` para la revisión.

**Brandfetch**: Carlos tiene el conector en plan gratuito.

- Permitido: `brand_search`, que no consume cuota, para resolver nombre a dominio y confirmar que una marca existe.
- No permitido sin permiso expreso de Carlos: `get_brand_data` y `get_brand`. Cada llamada gasta un crédito de un cupo que no se renueva.
- Nunca guardes ficheros de Brandfetch en el repo: su licencia de caché caduca a los 30 días y el almacenamiento propio es de su plan Enterprise.
- No uses sus URLs de CDN en la web de catálogo.

## 5. Proceso por marca

1. **Identificar**: nombre correcto, dominio, marca matriz, roles y sector. Lo que no puedas comprobar, vacío.
2. **Buscar fuente** según la sección 4. Guarda el original tal cual en `inbox/<id>/`.
3. **Normalizar** con `scripts/normalizar`: convertir a SVG si llega en PDF, EPS o AI; ajustar el `viewBox` al dibujo; quitar `width` y `height` fijos; quitar rectángulos de fondo; quitar metadatos de editor; prefijar todos los ids internos con el id de la marca; optimizar con SVGO sin perder precisión visible.
4. **Variantes** según la sección 7.
5. **Validar** con `scripts/validar` (sección 6).
6. **Hoja de contacto** con `scripts/hoja`: cada variante sobre blanco y sobre `#111111`, a tamaño grande y a 24 px de alto. Mírala. Si algo no se ve o se deforma, no pasa.
7. **Manifiesto y PR**: actualiza `data/logos.json`, estado `revision`, y deja la hoja de contacto en el PR.

Los pasos 3, 5 y 6 son scripts, no criterio tuyo: mismo resultado siempre y menos consumo.

## 6. Validación

`scripts/validar` falla si una variante:

- contiene `<image>`, `data:image` o `<text>` (no es un vector real o tiene texto sin trazar);
- no tiene `viewBox`, o tiene `width` o `height` fijos;
- tiene un rectángulo de fondo a canvas completo que no forma parte del logo;
- contiene scripts, referencias externas o metadatos de editor;
- tiene ids internos sin el prefijo de la marca (al incrustar varios SVG en una página, los ids repetidos rompen degradados y máscaras);
- no aparece en el manifiesto, o el manifiesto apunta a un fichero que no existe.

Avisa, sin fallar, si pesa más de 50 KB o si la variante para fondo oscuro tiene poco contraste sobre `#111111`.

## 7. Variantes

Objetivo por marca: una variante para fondo claro y otra para fondo oscuro. El color corporativo cuenta como una de las dos si se ve bien sobre ese fondo.

- **Existe la versión oficial**: úsala, `origen: oficial`.
- **Logo de una sola tinta y falta la otra versión**: genérala cambiando el relleno a `#FFFFFF` o `#000000`, `origen: derivada`.
- **Logo multicolor o con degradados y falta la versión negativa**: no la derives. Busca la oficial en el kit de prensa. Si no existe, deja la variante sin crear y anótalo en `notas` para que decida Carlos.
- **El logo oficial lleva placa o fondo propio**: consérvalo como variante oficial y anótalo. Busca además la versión sin placa.

## 8. Web de catálogo

Estática, sin backend, generada desde `data/logos.json`. Elige el stack más simple que cumpla y justifícalo en una línea. Despliegue en Vercel desde el repo.

- Vista por rol y sector, y vista de matriz con sus submarcas.
- Buscador por nombre y alias.
- Conmutador de fondo: claro, oscuro y un color libre.
- Por variante: copiar SVG, descargar SVG, descargar PNG y, desde la fase 2, copiar URL.
- Estado, origen y fuente visibles en cada variante.
- Vista "Pendientes de revisión": la variante junto al original de `inbox/`.
- `noindex` y acceso protegido. Propón la opción gratuita más simple en Vercel y confírmala en su documentación antes de implementarla.

Diseño sobrio: el protagonista es el logo. Si tienes las skills `frontend-design` y `break-ui`, úsalas: la primera para la dirección visual y la segunda para probar nombres largos y logos de proporciones extremas.

## 9. Publicación (fase 2)

Al fusionar en `main`, una GitHub Action sube los SVG aprobados a Cloudinary, carpeta `logoteca/`, con `public_id` igual a `logoteca/<id>/<fichero sin extensión>`. Las credenciales van en GitHub Secrets. El manifiesto guarda la URL de cada variante. Los PNG se piden a Cloudinary por URL, no se guardan.

## 10. Fases

Para después de cada paso y espera el visto bueno de Carlos.

**Fase 1, piloto**

1. Arranque e inventario de la base (`docs/INVENTARIO.md`).
2. Scripts `normalizar`, `validar` y `hoja`, probados sobre 5 marcas.
3. Piloto de 20 marcas, mezclando fáciles y difíciles. Primer PR.
4. Web mínima de catálogo con esas 20.

Al cerrar el piloto, informa de: cuántas de las 20 quedaron con las dos variantes sin intervención, cuántas necesitaron fuente externa y cuál, y qué casos no pudiste resolver.

**Fase 2**: resto de la base por lotes y publicación en Cloudinary.

**Fase 3**: skill de uso para decks y HTML, cola de peticiones y tarea programada.

## 11. Lo aprendido en la prueba del 14 de diciembre

Se probaron seis marcas con ficheros de un proveedor externo. Úsalas en el piloto como casos difíciles:

| Marca | Qué pasó |
|---|---|
| Atresmedia | Tenía versión positiva y negativa. Caso completo |
| laSexta | El SVG traía una placa oscura como fondo |
| Movistar Plus+ | Solo versión blanca |
| Teads | Solo versión blanca |
| Endesa | Solo versión para fondo claro. 46 degradados y 53 máscaras: no admite derivar a una tinta y sus ids chocan al incrustar |
| Santalucía | Solo versión en color para fondo claro |

Además, Neox no apareció: los buscadores por dominio no encuentran canales y submarcas sin web propia. Para esos casos, Wikimedia y el kit de prensa del grupo.
