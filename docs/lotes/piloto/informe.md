# Fase 1, paso 3: piloto de 20 marcas

Fecha: 15 de diciembre de 2026. Hoja de contacto: `docs/lotes/piloto/hoja-de-contacto.png`.

## Resumen (SPEC, sección 10)

- **Con las dos variantes (claro y oscuro, o una que vale para ambos): 14 de 20.**
- **Sin intervención, solo con la base: 5** (Antena 3, Neox, La 1, Europa FM y Onda Cero). Su fichero de la base es byte a byte el original de Commons.
- **Con fuente externa: 13.** Wikimedia Commons en 4 (Atresmedia en color, Movistar Plus+, El País y BBC). Web oficial en 9 (Atresmedia negativo, Atresmedia Publicidad, laSexta negativo, Teads, Endesa, Santalucía, Smartclip, Ideal y Duck TV).
- **Sin resolver: 6.** Performance TV no tiene ninguna fuente válida. A Endesa, El País, HuffPost y Samsung TV Plus les falta la versión para oscuro, y a Teads la versión para claro. Son logos multicolor o con degradados: la SPEC no permite derivarlos.

`scripts/validar`: 20 marcas, 27 variantes, 0 errores y 11 avisos (6 variantes que faltan, 4 matrices que aún no están en el catálogo y el contraste de Onda Cero ya aceptado).

## Hallazgo que corrige el inventario

El inventario decía que ningún SVG de la base era el original intacto. No es así en todos los casos: 9 marcas tienen en la base el fichero original de Commons, byte a byte (mismo SHA-1 que da la API de Commons). Son laSexta, Neox, Antena 3, La 1, Europa FM, Onda Cero, HuffPost, Samsung TV Plus y la variante de claro de cada una. En esas marcas la fuente pasa a ser `wikimedia`. BBC y El País sí traían una copia retocada y se han sustituido por el original.

## Cambio de modelo

Se añade el color `negativo` al nombre de fichero y al esquema: es la versión oficial en color para fondo oscuro. Hacía falta porque laSexta, Atresmedia y Teads tienen dos versiones en color (texto oscuro y texto claro) y el esquema solo admitía una. Ejemplo: `la-sexta--logo-negativo.svg`. CLAUDE.md, `scripts/comun.py` y `data/logos.schema.json` lo recogen.

## Por marca

| Marca | Fuente | Variantes | Derivado | Dudas |
|---|---|---|---|---|
| Atresmedia | Commons (color) y atresmedia.com (negativo) | color (claro), negativo (oscuro) | Nada | El SVG de Commons viene de formulatv.com; se ve igual que el de la web |
| Atresmedia Publicidad | atresmedia.com | blanco (oscuro), negro (claro) | Negro | No hay vector oficial de la versión en color, solo PNG en la base. Rol: se pone `medio` |
| laSexta | Base = Commons (color) y cabecera de lasexta.com (negativo) | color (claro), negativo (oscuro) | Nada | El negativo de la web lleva placa azul marino; se ha quitado como cualquier fondo. El original con placa queda en `inbox/la-sexta/` |
| Neox | Base = Commons | color (ambos) | Nada | Amarillo sobre blanco se lee, pero con poco contraste |
| Movistar Plus+ | Commons | negro (claro), blanco (oscuro) | Blanco | Matriz `telefonica`, pendiente de alta |
| Teads | teads.com | negativo (oscuro) | Nada | Falta la versión para claro: solo hay PNG en la web |
| Endesa | endesa.com | color (claro) | Nada | Falta la versión para oscuro. Fuente posible: la guía de aplicación del logo en endesa.com (PDF) |
| Santalucía | santalucia.es | color (claro), blanco (oscuro) | Nada | Ninguna |
| Antena 3 | Base = Commons, versión 2025 | color (ambos) | Nada | Ninguna |
| Smartclip | smartclip.tv | blanco (oscuro), negro (claro) | Negro | La versión roja oficial solo está en PNG. Confirmar dominio y rol |
| Performance TV | Ninguna | Ninguna (`sin_fuente`) | Nada | La base solo tiene reconstrucciones. Hace falta el máster de marca de Smartclip |
| El País | Commons | color (claro) | Nada | Falta la versión para oscuro (dos colores, no se deriva) |
| BBC | Commons, revisión 2021 | negro (claro), blanco (oscuro) | Blanco | Ninguna |
| La 1 | Base = Commons, logo 2026 | color (ambos) | Nada | Ninguna |
| Ideal | ideal.es, logo vigente sin luto | negro (claro), blanco (oscuro) | Blanco | Resuelta la duda del lazo |
| HuffPost | Base = Commons | color (claro) | Nada | Falta la versión para oscuro |
| Samsung TV Plus | Base = Commons | color (claro) | Nada | Falta la versión para oscuro. Dominio sin comprobar |
| Duck TV | ducktv.tv (`character-logo-ducktv.svg`) | color (ambos) | Nada | El `brand-2022.svg` de la web incrusta un PNG; se usa el otro logo oficial de la web, que es vector puro |
| Europa FM | Base = Commons | color (ambos) | Nada | Ninguna |
| Onda Cero | Base = Commons | color (ambos) | Nada | Ninguna |

## Cómo se descargó

El entorno en la nube no tenía salida a Wikimedia ni a las webs de las marcas. Los ficheros se bajaron con el navegador del ordenador de Carlos y se pasaron al repositorio comprobando la huella SHA-256 de cada uno. Los de Commons, además, se cotejaron con el SHA-1 que publica la API de Commons. Los originales quedan tal cual en `inbox/<id>/`.
