# Fase 1, paso 2: scripts probados sobre 5 marcas

Fecha: 15 de diciembre de 2026.

## Qué hay

| Fichero | Para qué |
|---|---|
| `scripts/normalizar ORIGEN DESTINO.svg` | Convierte PDF, EPS o AI a SVG, resuelve los `<style>` a atributos, quita metadatos de editor, quita el rectángulo de fondo (salvo `--conservar-fondo`), optimiza con SVGO, ajusta el `viewBox` al dibujo, quita `width` y `height` y prefija los ids con el id de la marca. Con `--tinta '#FFFFFF'` o `'#000000'` crea la variante derivada, y se niega si el logo tiene degradados, máscaras o más de un color |
| `scripts/validar [ID ...] [--medidas]` | Todas las comprobaciones de la SPEC, sección 6, más el esquema del manifiesto. `--medidas` rellena `bytes` y `proporcion` |
| `scripts/hoja SALIDA.png [ID ...]` | Hoja de contacto: original, sobre blanco, sobre `#111111` y a 24 px en los dos fondos |
| `scripts/svgo.config.mjs` | Configuración fija de SVGO (3 decimales) |
| `data/logos.schema.json` | Esquema del manifiesto |

Todo es determinista. Normalizar dos veces el mismo fichero da el mismo resultado byte a byte (comprobado con las 5 marcas).

## Cambios al modelo de datos de la SPEC (para que los apruebe Carlos)

- `fondo` admite `ambos`, además de `claro` y `oscuro`, para un logo en color que se ve bien en los dos fondos (Europa FM). Evita duplicar el mismo fichero.
- Campos nuevos y opcionales en cada variante: `original` (ruta del fichero de origen en `inbox/`), `derivada_de` (obligatorio en las derivadas) y `placa` (`true` si el logo oficial lleva fondo propio y se conserva).
- El original de las marcas de la base no se copia otra vez a `inbox/<id>/`: `original` apunta al fichero de `inbox/base-carlos/`.

## Las 5 marcas de prueba

| Marca | Qué pone a prueba | Resultado |
|---|---|---|
| BBC | Sin `viewBox`, con `width` y `height`. Una tinta | Logo negro oficial y blanco derivado. Completa |
| Europa FM | Degradado | Color oficial, vale para los dos fondos. Normalizar se niega a sacar la blanca, como debe |
| Ideal | Illustrator: comentario de editor, clases, degradados con ids genéricos | Negro oficial y blanco derivado. Duda pendiente (abajo) |
| laSexta | Caso de la sección 11. Dos colores | Solo variante para claro. Falta la negativa oficial |
| Onda Cero | Clases, máscara, multicolor | Color oficial con placa blanca, vale para los dos fondos con un aviso de contraste |

También probado aparte, con ficheros de prueba que no se suben: quitar y conservar un rectángulo de fondo, convertir desde PDF y desde EPS, y que `validar` detecta un SVG sin normalizar (estilos, clases, ids sin prefijo, comentarios de editor, fondo a canvas completo y ficheros fuera del manifiesto).

Resultado de `scripts/validar`: 0 errores y 6 avisos (4 de matrices que aún no están en el catálogo, la falta de oscuro de laSexta y el contraste de Onda Cero).

## Dudas para Carlos

1. **Ideal**: el original del CDN era la versión de luto, con lazo, y quien montó el pack quitó el lazo. Eso es retocar el logo. Propuesta: bajar el logo vigente sin luto de `ideal.es` en el piloto.
2. **laSexta**: sin versión para fondo oscuro. Hay que sacarla del kit de prensa de Atresmedia.
3. **Onda Cero**: sobre oscuro se pierde el borde negro de la placa, pero el logo se lee. ¿Vale como variante para los dos fondos?
4. **Todas**: los SVG de la base son copias retocadas del original (INVENTARIO, sección 2). Se han usado para probar los scripts. En el piloto se contrastarán con el original de Wikimedia, que este entorno aún no alcanza.

## Respuestas de Carlos (15-dic)

1. Ideal: OK, en el piloto se baja el logo vigente sin luto de `ideal.es`.
2. laSexta: Carlos no tiene el kit de prensa. En el piloto se busca la versión negativa en la web de laSexta o de Atresmedia.
3. Onda Cero: OK, vale para los dos fondos.
4. `fondo: ambos` y los campos nuevos: OK.
