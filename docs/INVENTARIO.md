# Inventario de la base de Carlos

Fecha: 15 de diciembre de 2026. Fase 1, paso 1.

Origen: carpeta `C:\ai\00-recursos\Logoteca\Logos` del PC de Carlos, copiada byte a byte a `inbox/base-carlos/Logos/`. Comprobado con SHA-256 fichero a fichero: la copia es idéntica al original. No se ha normalizado ni procesado nada.

## 1. Resumen

| Concepto | Cifra |
|---|---|
| Ficheros en la carpeta original | 1.642 |
| Ficheros copiados al repo | 1.637 (se omiten 4 `Thumbs.db` y 1 `.DS_Store`, basura de sistema) |
| SVG | 718 |
| PNG | 738 |
| JPG | 1 (fondo de marca de Performance TV, no es un logo) |
| Fichas `ficha.md` | 173 |
| `LEEME.txt` | 7 (5 de ellos son el mismo texto repetido) |
| Peso total | 73 MB |
| Marcas distintas | 177 (173 packs, menos 1 duplicado, más 5 carpetas propias) |

### Cómo está organizada

| Carpeta | Contenido | Marcas |
|---|---|---|
| `zip-oficiales-tv-lineal/` | Canales de TV lineal | 21 |
| `zip-oficiales-ctv/` | Canales FAST, OTT y plataformas | 54 |
| `zip-oficiales-web/` | Medios web, por temática IAB | 72 packs (71 marcas) |
| `zip-oficiales-radio/` | Emisoras | 6 |
| `zip-oficiales-fabricantes-tv/` | Fabricantes de televisores | 20 |
| `Logos Atresmedia/` | Atresmedia y Atresmedia Publicidad | 2 |
| `Logos Smartclip/` | Smartclip | 1 |
| `Logos Performance TV/` | Performance TV by Smartclip | 1 |
| `Logos Yellow-Mountain/` | Yellow Mountain | 1 |

Cada uno de los 173 packs trae 4 SVG (`color-sobre-claro`, `color-sobre-oscuro`, `monocromo-blanco`, `monocromo-negro`), los mismos 4 en PNG a 2600 px y una `ficha.md` con la procedencia.

## 2. Hallazgos que cambian el plan

1. **Ningún SVG de la base es el fichero oficial intacto.** Los 692 SVG de los packs son versiones ya retocadas por quien montó los packs: viewBox ampliado, rellenos inyectados, fondos y elementos eliminados (por ejemplo el lazo de luto de Ideal, Sur y Las Provincias, o el rectángulo de reserva de Samsung). El original descargado no está en la base, solo su URL en la ficha. Propuesta: en el piloto, volver a bajar el original desde la URL de la ficha (Commons o web oficial), guardarlo en `inbox/<id>/` y tratar la variante de la base como referencia, no como fuente.
2. **Las variantes de los packs son casi todas derivadas.** Normalmente solo una de las cuatro es el original (la de claro o la de oscuro). Las monocromas se generaron recoloreando, también en logos multicolor y con degradados, lo que la SPEC (sección 7) no permite. No se pueden marcar como `oficial`.
3. **Performance TV y Yellow Mountain son reconstrucciones, no originales.** Sus `LEEME.txt` lo dicen: vectores redibujados desde un PNG, con texto trazado "desde el original" y un 96,6 % y 98,4 % de coincidencia. Por la regla 1 de `CLAUDE.md` no pueden entrar como logo oficial. Hace falta el máster vectorial de marca (Carlos o el equipo de marca de Smartclip).
4. **Atresmedia y Smartclip solo están en PNG.** 6 PNG de Atresmedia (con y sin "Publicidad", en color y en contorno blanco y negro) y 12 de Smartclip (horizontal, horizontal pequeño, vertical y símbolo, en negro, rojo y blanco). Son raster oficiales de buena resolución, pero no hay vector. Hay que buscarlo en la web oficial o en el kit de prensa.
5. **Error en la base: ELF.** `elf_monocromo-blanco` es idéntico a `elf_monocromo-negro` (los dos son negros). Además su color sobre claro y sobre oscuro son el mismo fichero.
6. **HuffPost está dos veces.** `huffington-post/` y `huffpost/` son byte a byte iguales en sus 8 ficheros, aunque el LEEME dice que son archivos distintos. Es una sola marca.
7. **Ids y clases que chocarán al incrustar.** 450 SVG tienen ids internos sin prefijo (`Layer_1`, `cls-1`...) y 148 llevan un bloque `<style>` con clases genéricas. Al incrustar varios logos en una misma página, las clases chocan igual que los ids. `scripts/normalizar` debe resolver las clases a atributos y prefijar los ids.
8. **Higiene SVG frente a la sección 6 de la SPEC.** 420 SVG llevan `width`/`height` fijos, 68 no tienen `viewBox` (17 packs), 252 llevan metadatos de editor y 36 pesan más de 50 KB (FailArmy 134 KB, Daily Mail 123 KB, Men's Health 113 KB, Tennis Channel 65 KB, y los 20 de Performance TV y Yellow Mountain). Ninguno tiene `<image>`, `<text>`, scripts ni referencias externas.
9. **En 75 packs el "color sobre oscuro" es el mismo fichero que el "color sobre claro"**, y en 52 el "color sobre oscuro" es igual al "monocromo blanco". Es decir: en la práctica la mayoría de marcas tiene 3 variantes distintas, no 4.
10. **Casos con decisión pendiente de Carlos** (ya anotados en las fichas): Antena 3 (resuelto: se usa el logo 2025, el vigente), Sanyo (marca histórica), Seiki (vigencia sin confirmar), Sony (Commons avisa de que el SVG parece auto-trazado), 2M y Diario del AltoAragón (solo símbolo, sin texto).

## 3. Vector real y raster

| Tipo | Ficheros | Comentario |
|---|---|---|
| SVG vector real, de fuente oficial retocada | 692 | Los 173 packs. 0 `<image>`, 0 `<text>` |
| SVG vector reconstruido desde PNG | 26 | Performance TV (13) y Yellow Mountain (13). No oficiales |
| PNG renderizado desde los SVG de los packs | 718 | 692 de packs y 26 de Performance TV y Yellow Mountain. Redundantes: se pueden regenerar |
| PNG oficial sin vector disponible | 18 | Atresmedia (6) y Smartclip (12) |
| PNG hoja de contacto | 2 | Performance TV y Yellow Mountain |
| JPG | 1 | Fondo de marca de Performance TV |

## 4. Duplicados exactos (mismo SHA-256)

| Qué | Ficheros |
|---|---|
| HuffPost: `huffington-post/` = `huffpost/` | 8 pares |
| `LEEME.txt` de las 5 carpetas `zip-oficiales-*` | 5 copias del mismo texto |
| Dentro de un pack, color sobre claro = color sobre oscuro | 75 packs (SVG y PNG) |
| Dentro de un pack, color sobre oscuro = monocromo blanco | 52 packs |
| Dentro de un pack, color sobre claro = monocromo negro | 3 packs |
| Dentro de un pack, monocromo blanco = monocromo negro (error) | 1 pack (ELF) |

No hay duplicados entre marcas distintas aparte de HuffPost.

## 5. Variantes de las marcas sin pack estándar

| Marca | Ficheros | Variantes | Formato |
|---|---|---|---|
| Atresmedia | `logoAtresmedia`, `...OutlineBlack`, `...OutlineWhite` | Color para claro; contorno negro; contorno blanco | PNG 2453×1049 |
| Atresmedia Publicidad | `logoAtresmediaPublicidad`, `...OutlineBlack`, `...OutlineWhite` | Las mismas tres | PNG 2453×1049 |
| Smartclip | 12 PNG | Horizontal, horizontal pequeño, vertical y símbolo; cada uno en negro, rojo y blanco | PNG |
| Performance TV | 13 SVG + 13 PNG | Horizontal, horizontal sin byline, vertical y símbolo; color sobre claro y oscuro, monocromo blanco y negro | Reconstrucción |
| Yellow Mountain | 13 SVG + 13 PNG | Horizontal, horizontal sin claim, vertical y símbolo; color sobre claro y oscuro, monocromo blanco y negro | Reconstrucción |

Nota: el contorno de Atresmedia no es la versión negativa del logo en color, es otra pieza (solo líneas). Habrá que decidir si cuenta como variante para fondo oscuro o se busca la negativa oficial.

## 6. Marcas de la sección 11 de la SPEC en la base

| Marca | ¿Está en la base? | Qué hay |
|---|---|---|
| Atresmedia | Sí | Solo PNG (color y contornos) |
| laSexta | Sí | Pack desde `LaSexta 2024 Logo.svg` de Commons |
| Neox | Sí | Pack desde `Neox 2023 logo.svg` de Commons |
| Movistar Plus+ | No | Hay que buscarlo |
| Teads | No | Hay que buscarlo |
| Endesa | No | Hay que buscarlo |
| Santalucía | No | Hay que buscarlo |

## 7. Inventario por marca

Columnas:

- **Seguridad**: con qué seguridad identifico la marca. Alta: la carpeta, la ficha y el dibujo coinciden (lo he comprobado mirando una hoja de contacto de todos los logos). Media: la marca es esa, pero el logo puede no ser la versión que se quiere.
- **Fuente**: de dónde dice la ficha que salió el original.
- **Distintas**: cuántas de las 4 variantes SVG son ficheros realmente distintos.
- **Observaciones**: igualdades entre variantes y avisos.


### TV Lineal

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| 2M (Marruecos) | `2m` | Media | Wikimedia Commons | 3 | color claro=oscuro; Solo el símbolo; falta el texto 2M |
| Antena 3 | `antena-3` | Alta | Wikimedia Commons | 3 | color claro=oscuro; versión pendiente de decidir |
| Atreseries | `atreseries` | Alta | Wikimedia Commons | 4 |  |
| Canal 24 Horas | `canal-24-horas` | Alta | Wikimedia Commons | 4 |  |
| Canal Extremadura | `canal-extremadura` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Canal Sur | `canal-sur` | Alta | Web oficial | 3 | oscuro=mono blanco |
| EITB | `eitb` | Alta | Wikimedia Commons | 4 |  |
| Esport3 | `esport3` | Alta | Wikimedia Commons | 4 |  |
| Historia (History España) | `historia` | Media | Wikimedia Commons | 4 | 6 degradados; tuvo versión redibujada, ya sustituida; Logo "HISTORY" internacional; el canal español se llama Historia |
| La 1 | `la-1` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| La 2 | `la-2` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| laSexta | `lasexta` | Alta | Wikimedia Commons | 4 |  |
| Mega | `mega` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Motorvision | `motorvision` | Alta | Wikimedia Commons | 4 |  |
| Navarra Televisión | `navarra-television` | Alta | Wikimedia Commons | 4 | 1 degradados |
| Neox | `neox` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Nova | `nova` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Teledeporte | `teledeporte` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Telemadrid | `telemadrid` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| TV3 | `tv3` | Alta | Wikimedia Commons | 4 |  |
| À Punt | `a-punt` | Alta | Wikimedia Commons | 4 |  |

### CTV

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Africanews | `africanews` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Al Jazeera English | `al-jazeera` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| atresplayer | `atresplayer` | Alta | Web oficial | 4 |  |
| BBC | `bbc` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| BBC Earth | `bbc-earth` | Alta | Wikimedia Commons | 3 | color claro=oscuro; 5 degradados |
| BBC World News | `bbc-world-news` | Media | Wikimedia Commons | 3 | oscuro=mono blanco; Servicio integrado en BBC News en 2023 |
| Bloomberg | `bloomberg` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Bloomberg Television | `bloomberg-tv` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Bundesliga | `bundesliga` | Alta | Wikimedia Commons | 4 |  |
| CNBC | `cnbc` | Alta | Wikimedia Commons | 4 |  |
| CNN | `cnn` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| CuriosityStream | `curiositystream` | Alta | Wikimedia Commons | 4 | 1 máscaras |
| Dailymotion | `dailymotion` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Dateline (NBC) | `dateline` | Media | Wikimedia Commons | 3 | oscuro=mono blanco; Lockup del programa; el canal FAST es Dateline 24/7 |
| Deluxe Lounge | `deluxe-lounge` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Deutsche Welle | `dw` | Alta | Wikimedia Commons | 4 |  |
| DFB (Federación Alemana de Fútbol) | `dfb` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Duck TV | `ducktv` | Alta | Web oficial | 3 | color claro=oscuro; degradado PNG sustituido por plano |
| Ecuavisa | `ecuavisa` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Euronews | `euronews` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| European League of Football | `elf` | Alta | Wikimedia Commons | 2 | color claro=oscuro; 2 degradados; ERROR: monocromo blanco es negro |
| FailArmy | `failarmy` | Alta | Web oficial | 3 | color claro=oscuro; 134 KB |
| Fashion TV | `fashion-tv` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| FIFA+ | `fifa-plus` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| France 24 | `france-24` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Fuel TV | `fuel-tv` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| LaLiga | `laliga` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Love Nature | `love-nature` | Alta | Wikimedia Commons | 4 |  |
| MTV | `mtv` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| MTV 00s | `mtv-00s` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| NBC News | `nbc-news` | Alta | Wikimedia Commons | 4 |  |
| Newsmax | `newsmax` | Alta | Wikimedia Commons | 3 | color claro=oscuro; 2 degradados |
| NHK World-Japan | `nhk-world` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Plex | `plex` | Alta | Wikimedia Commons | 4 |  |
| Pluto TV | `pluto-tv` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Pocoyó | `pocoyo` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Qello Concerts | `qello` | Alta | Web oficial | 4 |  |
| Rakuten TV | `rakuten-tv` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Real Betis | `real-betis` | Alta | Web oficial | 3 | color claro=oscuro |
| Samsung TV Plus | `samsung-tv-plus` | Alta | Wikimedia Commons | 4 |  |
| Sky News | `sky-news` | Alta | Wikimedia Commons | 4 | 3 degradados |
| Stingray | `stingray` | Alta | Web oficial | 4 |  |
| Stingray Djazz | `djazz` | Alta | Wikimedia Commons | 4 |  |
| Tennis Channel | `tennis-channel` | Alta | Wikimedia Commons | 4 | 65 KB |
| Top Gear | `top-gear` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Trace | `trace` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Trace Urban | `trace-urban` | Media | Wikimedia Commons | 3 | color claro=oscuro; Archivo de 2010; puede haber versión más nueva |
| TRT World | `trt-world` | Alta | Wikimedia Commons | 4 | 14 degradados |
| TV Azteca Internacional | `tv-azteca` | Media | Wikimedia Commons | 3 | color claro=oscuro; Variante TV de paga internacional, no el logo corporativo |
| USGA | `usga` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Vevo | `vevo` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Vodafone | `vodafone` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Weathernews | `weathernews` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| WildEarth | `wildearth` | Alta | Web oficial | 4 |  |

### Radio

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Cadena SER | `cadena-ser` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Europa FM | `europa-fm` | Alta | Wikimedia Commons | 3 | color claro=oscuro; 1 degradados |
| LOS40 | `los40` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Melodía FM | `melodia-fm` | Alta | Wikimedia Commons | 4 |  |
| Onda Cero | `onda-cero` | Alta | Wikimedia Commons | 4 | 1 máscaras |
| RAC1 | `rac1` | Alta | Wikimedia Commons | 3 | color claro=oscuro |

### Fabricantes TV

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| AOC | `aoc` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Beko | `beko` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Grundig | `grundig` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Hisense | `hisense` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Hitachi | `hitachi` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| JVC | `jvc` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Loewe (televisores) | `loewe` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Panasonic | `panasonic` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Philips | `philips` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Polaroid | `polaroid` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Regal | `regal` | Alta | Wikimedia Commons | 4 |  |
| Samsung | `samsung` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Sanyo | `sanyo` | Media | Wikimedia Commons | 3 | color claro=oscuro; Marca histórica bajo licencia |
| Seiki | `seiki` | Media | Wikimedia Commons | 3 | oscuro=mono blanco; Vigencia de la marca sin confirmar |
| Sharp | `sharp` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Sony | `sony` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco; Commons avisa de auto-trazado |
| Telefunken | `telefunken` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Toshiba | `toshiba` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Vestel | `vestel` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Westinghouse | `westinghouse` | Alta | Wikimedia Commons | 3 | color claro=oscuro |

### Web · Ciencia y naturaleza

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| National Geographic | `national-geographic` | Alta | Wikimedia Commons | 4 | tuvo versión redibujada, ya sustituida |

### Web · Cocina

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Canal Cocina | `canal-cocina` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |

### Web · Compras

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Wallapop | `wallapop` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |

### Web · Deportes

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| AS | `as` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |
| Biwenger | `biwenger` | Alta | Web oficial | 2 | oscuro=mono blanco, claro=mono negro |
| Estadio Deportivo | `estadio-deportivo` | Alta | Web oficial | 3 | color claro=oscuro |
| Fórmula 1 | `formula-1` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Mundo Deportivo | `mundo-deportivo` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |
| Runner's World | `runners-world` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco; tuvo versión redibujada, ya sustituida |
| Sport | `sport` | Alta | Wikimedia Commons | 3 | color claro=oscuro |

### Web · Entretenimiento

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Diez Minutos | `diez-minutos` | Alta | Web oficial | 3 | color claro=oscuro |
| Fandom | `fandom` | Alta | Wikimedia Commons | 4 |  |
| FilmAffinity | `filmaffinity` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |
| Lecturas | `lecturas` | Alta | Web oficial | 2 | oscuro=mono blanco, claro=mono negro; tuvo versión redibujada, ya sustituida |
| MeriStation | `meristation` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |
| ¡HOLA! | `hola` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |

### Web · Estilo y moda

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Cosmopolitan | `cosmopolitan` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Elle | `elle` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Esquire | `esquire` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Harper's Bazaar | `harpers-bazaar` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Marie Claire | `marie-claire` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Mujer Hoy | `mujer-hoy` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Shangay | `shangay` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |

### Web · Hogar

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Arquitectura y Diseño | `arquitectura-y-diseno` | Alta | Web oficial | 4 | 1 máscaras |
| El Mueble | `el-mueble` | Alta | Web oficial | 2 | oscuro=mono blanco, claro=mono negro; tuvo versión redibujada, ya sustituida |

### Web · Inmobiliario

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| tucasa.com | `tu-casa` | Alta | Web oficial | 3 | color claro=oscuro |

### Web · Motor

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| coches.com | `coches-com` | Alta | Wikimedia Commons | 4 | tuvo versión redibujada, ya sustituida |
| El Motor (El País) | `motor-el-pais` | Media | Web oficial | 4 | El logo dice "EL MOTOR" |

### Web · Negocios y finanzas

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Cinco Días | `cincodias` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco; tuvo versión redibujada, ya sustituida |

### Web · Noticias

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| 20minutos | `20minutos` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| ABC | `abc` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco; tuvo versión redibujada, ya sustituida |
| Atlántico Diario | `atlantico` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Burgos Conecta | `burgos-conecta` | Alta | Web oficial | 4 |  |
| Canarias7 | `canarias-7` | Alta | Web oficial | 3 | color claro=oscuro |
| Daily Mail | `daily-mail` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco; 123 KB |
| Diario de Burgos | `diario-de-burgos` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Diario de León | `diario-de-leon` | Alta | Wikimedia Commons | 3 | oscuro=mono blanco |
| Diario del AltoAragón | `diario-del-alto-aragon` | Media | Web oficial | 3 | oscuro=mono blanco; Solo el símbolo; falta el wordmark |
| Diario Sur | `sur` | Alta | Web oficial | 3 | oscuro=mono blanco; 3 degradados; 1 máscaras; original de luto, lazo quitado |
| El Comercio | `el-comercio` | Alta | Web oficial | 3 | oscuro=mono blanco |
| El Confidencial | `el-confidencial` | Alta | Web oficial | 4 |  |
| El Correo | `el-correo` | Alta | Web oficial | 3 | oscuro=mono blanco |
| El Diario Montañés | `el-diario-montanes` | Alta | Web oficial | 3 | oscuro=mono blanco |
| El Diario Vasco | `diario-vasco` | Alta | Web oficial | 3 | oscuro=mono blanco |
| El Norte de Castilla | `el-norte-de-castilla` | Alta | Web oficial | 3 | oscuro=mono blanco |
| El País | `el-pais` | Alta | Wikimedia Commons | 4 |  |
| Heraldo de Aragón | `heraldo` | Alta | Web oficial | 3 | oscuro=mono blanco |
| Hoy (Extremadura) | `hoy` | Alta | Web oficial | 3 | oscuro=mono blanco |
| Huelva24 | `huelva24` | Alta | Web oficial | 4 |  |
| HuffPost | `huffington-post` | Alta | Wikimedia Commons | 4 | duplicado exacto de la otra carpeta HuffPost |
| HuffPost | `huffpost` | Alta | Wikimedia Commons | 4 | tuvo versión redibujada, ya sustituida; duplicado exacto de la otra carpeta HuffPost |
| Ideal | `ideal` | Alta | Web oficial | 3 | oscuro=mono blanco; 3 degradados; original de luto, lazo quitado |
| Información (Alicante) | `informacion` | Alta | Web oficial | 3 | color claro=oscuro |
| La Gaceta de Salamanca | `la-gaceta-de-salamanca` | Alta | Web oficial | 4 |  |
| La Nación (Argentina) | `la-nacion` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| La Nueva España | `lne` | Alta | Web oficial | 3 | oscuro=mono blanco |
| La Razón | `la-razon` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| La Rioja | `la-rioja` | Alta | Web oficial | 3 | oscuro=mono blanco |
| La Vanguardia | `la-vanguardia` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| La Verdad | `la-verdad` | Alta | Web oficial | 3 | oscuro=mono blanco |
| La Voz de Almería | `la-voz-de-almeria` | Alta | Web oficial | 4 |  |
| La Voz de Cádiz | `la-voz-de-cadiz` | Alta | Web oficial | 3 | oscuro=mono blanco |
| La Voz de Galicia | `la-voz-de-galicia` | Alta | Wikimedia Commons | 3 | color claro=oscuro |
| Las Provincias | `las-provincias` | Alta | Web oficial | 3 | oscuro=mono blanco; 3 degradados; 1 máscaras; original de luto, lazo quitado |
| leonoticias | `leon-noticias` | Alta | Web oficial | 4 |  |
| Libertad Digital | `libertad-digital` | Alta | Web oficial | 4 | tuvo versión redibujada, ya sustituida |
| Libre Mercado | `libre-mercado` | Alta | Web oficial | 4 | tuvo versión redibujada, ya sustituida |

### Web · Salud y bienestar

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Cuerpomente | `cuerpo-mente` | Alta | Web oficial | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |
| Men's Health | `mens-health` | Alta | Wikimedia Commons | 3 | color claro=oscuro; 113 KB; tuvo versión redibujada, ya sustituida |
| Women's Health | `womens-health` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |

### Web · Sociedad

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| hacesfalta.org | `hacesfalta` | Alta | Web oficial | 4 |  |

### Web · Viajes

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Lonely Planet | `lonely-planet` | Alta | Wikimedia Commons | 3 | color claro=oscuro; tuvo versión redibujada, ya sustituida |

### Carpetas propias (sin pack estándar)

| Marca | Carpeta | Seguridad | Fuente | Distintas | Observaciones |
|---|---|---|---|---|---|
| Atresmedia | `Logos Atresmedia` | Alta | Sin ficha (Carlos) | 3 PNG | Solo raster. Color para claro y contornos negro y blanco |
| Atresmedia Publicidad | `Logos Atresmedia` | Alta | Sin ficha (Carlos) | 3 PNG | Solo raster. Submarca de Atresmedia |
| Smartclip | `Logos Smartclip` | Alta | Sin ficha (Carlos) | 12 PNG | Solo raster. Negro, rojo y blanco en 4 composiciones |
| Performance TV | `Logos Performance TV` | Alta | Reconstrucción desde PNG | 13 SVG | No oficial. Falta el máster de marca |
| Yellow Mountain | `Logos Yellow-Mountain` | Alta | Reconstrucción desde PNG | 13 SVG | No oficial. Falta el máster de marca |

## 8. Lista cerrada de sectores (aprobada por Carlos el 15-dic)

El campo `sector` es uno solo por marca. Propongo dos bloques: uno para medios, plataformas y empresas del sector publicitario, y otro para anunciantes con la clasificación de InfoAdex, como pide la SPEC.

### 8.1. Medios, plataformas y sector publicitario (10)

| Sector | Para qué | Ejemplos de la base |
|---|---|---|
| Grupo de comunicación | Marcas matriz que agrupan canales, cabeceras o emisoras | Atresmedia, RTVE, Vocento, PRISA |
| Televisión | Canales lineales nacionales, autonómicos e internacionales de noticias | Antena 3, La 1, TV3, CNN |
| Canal temático y FAST | Canales temáticos de pago y canales FAST | Atreseries, Historia, Love Nature, FailArmy |
| Plataforma de vídeo | OTT, AVOD, agregadores y apps de streaming | atresplayer, Pluto TV, Rakuten TV, Samsung TV Plus |
| Radio y audio | Emisoras y plataformas de audio | Cadena SER, Onda Cero, LOS40 |
| Prensa y noticias digitales | Diarios en papel y nativos digitales de información general | El País, ABC, El Confidencial |
| Revistas y medios temáticos | Cabeceras de moda, motor, hogar, salud, ocio, deportes | Elle, ¡HOLA!, AS, MeriStation |
| Deporte | Ligas, federaciones, competiciones y clubes | LaLiga, Bundesliga, Real Betis, FIFA+ |
| Publicidad y AdTech | Exclusivistas, adtech y soluciones publicitarias | Smartclip, Atresmedia Publicidad, Teads, Performance TV |
| Fabricantes de TV y dispositivos | Fabricantes de televisores y dispositivos conectados | Samsung, Sony, Hisense, Philips |

Duda para Carlos: ¿separar "Televisión autonómica" de "Televisión"? En la base hay 8 autonómicas. Lo dejo dentro de Televisión para no multiplicar sectores; el filtro por grupo (`matriz`) ya las agrupa.

### 8.2. Anunciantes: clasificación InfoAdex (21)

Alimentación · Automoción · Bebidas · Belleza e higiene · Construcción · Cultura, enseñanza y medios de comunicación · Deportes y tiempo libre · Distribución y restauración · Energía · Equipos de oficina y comercio · Finanzas y seguros · Hogar · Industrial, material de trabajo y agropecuario · Limpieza · Objetos personales · Salud · Servicios públicos y privados · Telecomunicaciones e internet · Textil y vestimenta · Transporte, viajes y turismo · Varios.

Aviso: esta lista la escribo de memoria a partir de los informes de InfoAdex. No he podido abrir infoadex.es desde el entorno para comprobar la redacción exacta de la edición vigente. Hay que contrastarla antes de fijarla en `data/logos.schema.json`.

Regla propuesta: si una marca tiene el rol `anunciante` además de otro (Samsung es fabricante y anunciante; Vodafone es plataforma y anunciante), el `sector` es el de su actividad principal y el rol `anunciante` permite filtrarla con los anunciantes.

## 9. Marcas matriz y submarcas (aprobadas por Carlos el 15-dic)

Solo marcas que están en la base o en el piloto. "Confianza" indica si la relación es un dato que conozco bien o si hay que comprobarlo antes de escribirlo en el manifiesto (regla 2: no inventar datos).

| Matriz | Submarcas | Confianza |
|---|---|---|
| Atresmedia | Antena 3, laSexta, Neox, Nova, Mega, Atreseries, atresplayer, Onda Cero, Europa FM, Melodía FM, Atresmedia Publicidad, Smartclip | Alta |
| Smartclip | Performance TV | Alta |
| Smartclip o Atresmedia | Yellow Mountain | A confirmar por Carlos |
| RTVE | La 1, La 2, Teledeporte, Canal 24 Horas | Alta |
| PRISA | El País, AS, Cinco Días, Cadena SER, LOS40 | Alta |
| El País | El Motor | Alta (es una sección de El País) |
| Vocento | ABC, El Correo, El Diario Vasco, El Comercio, El Diario Montañés, El Norte de Castilla, Hoy, Ideal, La Rioja, La Verdad, La Voz de Cádiz, Las Provincias, Diario Sur, Mujer Hoy | Alta |
| Vocento | Canarias7, Burgos Conecta, leonoticias, Huelva24, La Gaceta de Salamanca | A confirmar (las fichas dicen que el SVG sale del CDN de Vocento, pero eso no prueba la propiedad) |
| Grupo Godó | La Vanguardia, Mundo Deportivo, RAC1 | Alta |
| Prensa Ibérica | Información, La Nueva España | Alta |
| Libertad Digital | Libre Mercado | Alta |
| CCMA | TV3, Esport3 | Alta |
| BBC | BBC Earth, BBC World News, Top Gear | Alta |
| NBCUniversal | CNBC, NBC News, Dateline | Alta |
| Paramount | MTV, MTV 00s, Pluto TV | Alta |
| Stingray | Djazz, Qello | Alta |
| Trace | Trace Urban | Alta |
| Samsung | Samsung TV Plus | Alta |
| Vestel | Regal | Alta (lo dice la web oficial de Regal según la ficha) |
| Telefónica / Movistar | Movistar Plus+ | Alta |
| Hearst España | Cosmopolitan, Elle, Esquire, Harper's Bazaar, Diez Minutos | A confirmar |
| RBA | Lecturas, El Mueble, Cuerpomente, Arquitectura y Diseño | A confirmar |

Decisiones de modelo que propongo:

- La matriz es la marca madre directa, un solo nivel por relación: Performance TV apunta a Smartclip, Smartclip a Atresmedia. La web reconstruye el árbol.
- Las matrices también son marcas del catálogo y necesitan logo propio (Vocento, PRISA, RTVE, Godó, Prensa Ibérica, CCMA, NBCUniversal, Paramount...). La mayoría no está en la base: entrarían en la fase 2.
- HuffPost: una sola marca, id `huffpost`.

## 10. Las 20 marcas del piloto (aprobadas por Carlos el 15-dic)

Mezcla de fáciles y difíciles. Las 7 de la sección 11 de la SPEC van todas. Cada una prueba algo distinto del proceso.

| # | Marca | Dificultad | Qué pone a prueba |
|---|---|---|---|
| 1 | Atresmedia | Difícil | Sección 11. En la base solo hay PNG; hay que encontrar el vector oficial |
| 2 | laSexta | Media | Sección 11. Placa oscura de fondo en la prueba del 14-dic |
| 3 | Neox | Media | Sección 11. Submarca sin web propia; aquí sí está en Commons |
| 4 | Movistar Plus+ | Difícil | Sección 11. No está en la base; solo existía en blanco |
| 5 | Teads | Difícil | Sección 11. No está en la base; solo existía en blanco |
| 6 | Endesa | Difícil | Sección 11. Degradados y máscaras: no se puede derivar; ids que chocan |
| 7 | Santalucía | Difícil | Sección 11. Falta la versión para oscuro |
| 8 | Antena 3 | Media | Versión 2025 (decidido): es la vigente en la cabecera de antena3.com y la que Atresmedia usa desde enero de 2025; la 2017-2025 queda como histórica |
| 9 | Smartclip | Difícil | Solo PNG; vector desde web o kit de marca |
| 10 | Performance TV | Difícil | Reconstrucción no oficial; hace falta el máster |
| 11 | Atresmedia Publicidad | Media | Submarca; solo PNG |
| 12 | Onda Cero | Media | Versión invertida y máscara |
| 13 | Europa FM | Media | Degradado: no admite mono derivado |
| 14 | El País | Fácil | Una tinta: caso base de derivación |
| 15 | BBC | Fácil | Una tinta con letras en negativo; sin viewBox en la base |
| 16 | La 1 | Fácil | Logo 2026 de RTVE, una tinta |
| 17 | Ideal | Media | El original servido es la versión de luto; quitar el lazo es retocar el logo |
| 18 | HuffPost | Fácil | Fusionar el duplicado en un id |
| 19 | Samsung TV Plus | Media | Submarca de Samsung con icono a color |
| 20 | Duck TV | Difícil | El original incrusta un PNG para el degradado |

Si Carlos prefiere menos casos de grupo y más de anunciantes, los candidatos a cambiar son Onda Cero, La 1 y Duck TV.

## 11. Entorno: herramientas y dominios

Herramientas instaladas y probadas con `scripts/instalar.sh` (idempotente, 16 s en un entorno limpio, todo gratuito):

| Herramienta | Versión | Para qué |
|---|---|---|
| potrace | 1.16 | Vectorizar una tinta (último recurso) |
| ghostscript | 10.02 | Convertir EPS y AI |
| pdftocairo (poppler) | 24.02 | PDF a SVG |
| rsvg-convert (librsvg) | 2.58 | SVG a PNG para hojas de contacto |
| SVGO | 4.1 | Optimizar SVG |
| lxml, jsonschema, Pillow | 6.1, 4.26, 13.0 | Leer y reescribir SVG, validar manifiesto, hojas de contacto |
| vtracer | 0.6 | Vectorizar en color (último recurso) |

Ya instalados y sin coste de red: npm, PyPI y los repositorios de Ubuntu son accesibles. `simple-icons` se instalará por npm cuando haga falta.

Dominios que el entorno bloquea hoy y que hacen falta:

| Dominio | Para qué | Cuándo |
|---|---|---|
| `commons.wikimedia.org` | API de Commons: buscar y leer la página del fichero | Paso 2 y piloto |
| `upload.wikimedia.org` | Descargar el SVG original | Paso 2 y piloto |
| Webs oficiales de las marcas del piloto | Kits de prensa y SVG de cabecera | Piloto. Propongo abrirlas por lote, con la lista exacta de hosts de cada lote |

Para el piloto, la lista concreta sería: `www.atresmedia.com`, `statics.atresmedia.com`, `www.lasexta.com`, `www.movistarplus.es`, `www.teads.com`, `www.endesa.com`, `www.santalucia.es`, `www.smartclip.tv` y `www.rtve.es`. Los hosts exactos de cada kit de prensa pueden cambiar al buscarlos; los confirmaré antes de pedirlos.
