"""Código compartido por scripts/normalizar, scripts/validar y scripts/hoja.

Todo es determinista: mismo fichero de entrada, mismo resultado.
Dependencias: lxml, Pillow, jsonschema, rsvg-convert y svgo (scripts/instalar.sh).
"""
from __future__ import annotations

import io
import json
import re
import subprocess
from pathlib import Path

from lxml import etree
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
MANIFIESTO = RAIZ / "data" / "logos.json"
ESQUEMA = RAIZ / "data" / "logos.schema.json"
SVGO_CONFIG = RAIZ / "scripts" / "svgo.config.mjs"

SVG_NS = "http://www.w3.org/2000/svg"
XLINK_NS = "http://www.w3.org/1999/xlink"
NS_PERMITIDOS = {SVG_NS, XLINK_NS, "http://www.w3.org/XML/1998/namespace"}

ID_MARCA = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
NOMBRE_FICHERO = re.compile(
    r"^(?P<id>[a-z0-9]+(?:-[a-z0-9]+)*)--(?P<tipo>logo|simbolo|wordmark)-(?P<color>color|negativo|blanco|negro)\.svg$"
)

# Elementos que no se pintan directamente (definiciones, máscaras, recortes...).
NO_PINTADOS = {
    "defs", "mask", "clipPath", "symbol", "pattern", "marker", "linearGradient",
    "radialGradient", "filter", "style", "title", "desc", "metadata", "script",
}
FORMAS = {"path", "rect", "circle", "ellipse", "polygon", "polyline", "line", "use"}

# Propiedades CSS que también existen como atributo de presentación SVG.
PRESENTACION = {
    "clip-path", "clip-rule", "color", "color-interpolation", "color-interpolation-filters",
    "display", "fill", "fill-opacity", "fill-rule", "filter", "flood-color", "flood-opacity",
    "font-family", "font-size", "font-style", "font-weight", "letter-spacing", "lighting-color",
    "marker-end", "marker-mid", "marker-start", "mask", "opacity", "overflow", "paint-order",
    "shape-rendering", "stop-color", "stop-opacity", "stroke", "stroke-dasharray",
    "stroke-dashoffset", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
    "stroke-opacity", "stroke-width", "transform", "vector-effect", "visibility",
}


class ErrorLogo(Exception):
    """Fallo que impide procesar un fichero. El mensaje va en español, para Carlos."""


def local(tag) -> str:
    if not isinstance(tag, str):
        return ""
    return etree.QName(tag).localname


def ns(tag) -> str | None:
    if not isinstance(tag, str):
        return None
    return etree.QName(tag).namespace


def leer_svg(ruta: Path) -> etree._ElementTree:
    parser = etree.XMLParser(remove_blank_text=False, resolve_entities=False, no_network=True, huge_tree=False)
    try:
        return etree.parse(str(ruta), parser)
    except etree.XMLSyntaxError as e:
        raise ErrorLogo(f"{ruta}: no es un SVG legible ({e})")


def numeros(texto: str) -> list[float]:
    return [float(x) for x in re.findall(r"[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", texto or "")]


def viewbox(raiz) -> tuple[float, float, float, float] | None:
    vb = raiz.get("viewBox")
    if vb:
        n = numeros(vb)
        if len(n) == 4 and n[2] > 0 and n[3] > 0:
            return tuple(n)  # type: ignore[return-value]
        return None
    return None


def longitud(valor: str | None) -> float | None:
    if not valor:
        return None
    m = re.fullmatch(r"\s*([-+]?\d*\.?\d+)\s*(px)?\s*", valor)
    return float(m.group(1)) if m else None


# ---------------------------------------------------------------- estilos

def parse_estilo(texto: str | None) -> dict[str, str]:
    props: dict[str, str] = {}
    for decl in (texto or "").split(";"):
        if ":" in decl:
            k, v = decl.split(":", 1)
            k, v = k.strip().lower(), v.strip()
            if k and v:
                props[k] = v
    return props


def parse_css(css: str, origen: str) -> list[tuple[str, dict[str, str]]]:
    """Devuelve reglas (clase, propiedades) en orden. Solo admite selectores de clase simples."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    reglas: list[tuple[str, dict[str, str]]] = []
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        selectores, cuerpo = m.group(1).strip(), m.group(2)
        if selectores.startswith("@"):
            raise ErrorLogo(f"{origen}: el bloque <style> usa una regla {selectores.split()[0]} que no sé resolver")
        props = parse_estilo(cuerpo)
        for sel in selectores.split(","):
            sel = sel.strip()
            if not re.fullmatch(r"\.[A-Za-z_][\w-]*", sel):
                raise ErrorLogo(f"{origen}: el bloque <style> usa el selector '{sel}'; solo sé resolver clases simples")
            reglas.append((sel[1:], props))
    resto = re.sub(r"([^{}]+)\{([^{}]*)\}", "", css).strip()
    if resto:
        raise ErrorLogo(f"{origen}: el bloque <style> tiene CSS que no entiendo: {resto[:60]}")
    return reglas


# ---------------------------------------------------------------- render

def renderizar(svg_bytes: bytes, ancho: int | None = None, alto: int | None = None,
               fondo: str | None = None) -> Image.Image:
    cmd = ["rsvg-convert", "--format=png"]
    if ancho:
        cmd += ["-w", str(ancho)]
    if alto:
        cmd += ["-h", str(alto)]
    if ancho and alto:
        cmd += ["--keep-aspect-ratio"]
    if fondo:
        cmd += ["-b", fondo]
    r = subprocess.run(cmd, input=svg_bytes, capture_output=True)
    if r.returncode != 0:
        raise ErrorLogo(f"rsvg-convert no pudo pintar el SVG: {r.stderr.decode(errors='replace').strip()}")
    return Image.open(io.BytesIO(r.stdout)).convert("RGBA")


def caja_dibujo(raiz, lado_px: int = 4000) -> tuple[float, float, float, float] | None:
    """Caja real del dibujo en unidades del SVG, renderizando con margen alrededor del viewBox.

    Devuelve (x, y, ancho, alto) o None si no se pinta nada.
    """
    vb = viewbox(raiz)
    if vb is None:
        raise ErrorLogo("el SVG no tiene viewBox válido")
    x, y, w, h = vb
    ex, ey, ew, eh = x - w / 2, y - h / 2, w * 2, h * 2
    escala = lado_px / max(ew, eh)
    copia = etree.fromstring(etree.tostring(raiz))
    copia.set("viewBox", f"{ex} {ey} {ew} {eh}")
    copia.set("width", str(round(ew * escala)))
    copia.set("height", str(round(eh * escala)))
    img = renderizar(etree.tostring(copia))
    caja = img.getchannel("A").getbbox()
    if not caja:
        return None
    px0, py0, px1, py1 = caja
    sx, sy = ew / img.width, eh / img.height
    return (ex + px0 * sx, ey + py0 * sy, (px1 - px0) * sx, (py1 - py0) * sy)


# ---------------------------------------------------------------- fondo

def _puntos_rectangulo(d: str) -> list[tuple[float, float]] | None:
    """Si el path es un único rectángulo con líneas rectas, devuelve sus vértices."""
    tokens = re.findall(r"[MmLlHhVvZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", d or "")
    if not tokens or re.search(r"[CcSsQqTtAa]", d):
        return None
    pts: list[tuple[float, float]] = []
    cx = cy = 0.0
    i, cmd, subpaths = 0, None, 0
    while i < len(tokens):
        t = tokens[i]
        if re.fullmatch(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                continue
            if cmd in "Mm":
                subpaths += 1
                if subpaths > 1:
                    return None
            continue
        try:
            if cmd in ("M", "L"):
                cx, cy = float(tokens[i]), float(tokens[i + 1]); i += 2
                cmd = "L" if cmd == "M" else cmd
            elif cmd in ("m", "l"):
                cx, cy = cx + float(tokens[i]), cy + float(tokens[i + 1]); i += 2
                cmd = "l" if cmd == "m" else cmd
            elif cmd == "H":
                cx = float(t); i += 1
            elif cmd == "h":
                cx += float(t); i += 1
            elif cmd == "V":
                cy = float(t); i += 1
            elif cmd == "v":
                cy += float(t); i += 1
            else:
                return None
        except (IndexError, ValueError, TypeError):
            return None
        pts.append((cx, cy))
    return pts if 4 <= len(pts) <= 5 else None


def _caja_elemento(el) -> tuple[float, float, float, float] | None:
    tag = local(el.tag)
    if tag == "rect":
        if el.get("rx") or el.get("ry"):
            return None
        try:
            return (float(el.get("x", 0)), float(el.get("y", 0)), float(el.get("width")), float(el.get("height")))
        except (TypeError, ValueError):
            return None
    if tag == "path":
        pts = _puntos_rectangulo(el.get("d", ""))
        if not pts:
            return None
        xs = sorted({round(p[0], 3) for p in pts})
        ys = sorted({round(p[1], 3) for p in pts})
        if len(xs) != 2 or len(ys) != 2:
            return None
        return (xs[0], ys[0], xs[1] - xs[0], ys[1] - ys[0])
    if tag == "polygon":
        n = numeros(el.get("points", ""))
        pts = list(zip(n[0::2], n[1::2]))
        xs = sorted({round(p[0], 3) for p in pts})
        ys = sorted({round(p[1], 3) for p in pts})
        if len(pts) in (4, 5) and len(xs) == 2 and len(ys) == 2:
            return (xs[0], ys[0], xs[1] - xs[0], ys[1] - ys[0])
    return None


def primer_pintado(raiz):
    for el in raiz.iter():
        if el is raiz or not isinstance(el.tag, str):
            continue
        if any(local(a.tag) in NO_PINTADOS for a in el.iterancestors()) or local(el.tag) in NO_PINTADOS:
            continue
        if local(el.tag) in FORMAS or local(el.tag) in {"text", "image"}:
            return el
    return None


def rectangulo_fondo(raiz):
    """Devuelve el elemento si el primer elemento pintado es un rectángulo opaco que cubre el viewBox."""
    vb = viewbox(raiz)
    el = primer_pintado(raiz)
    if vb is None or el is None:
        return None
    if el.get("transform") or any(a.get("transform") for a in el.iterancestors() if a is not raiz):
        return None
    caja = _caja_elemento(el)
    if not caja:
        return None
    fill = (el.get("fill") or parse_estilo(el.get("style")).get("fill") or "#000").strip().lower()
    if fill in ("none", "transparent"):
        return None
    for prop in ("opacity", "fill-opacity"):
        v = el.get(prop) or parse_estilo(el.get("style")).get(prop)
        if v is not None and float(numeros(v)[0] if numeros(v) else 1) < 0.99:
            return None
    vx, vy, vw, vh = vb
    x, y, w, h = caja
    tol_x, tol_y = vw * 0.01, vh * 0.01
    cubre = x <= vx + tol_x and y <= vy + tol_y and x + w >= vx + vw - tol_x and y + h >= vy + vh - tol_y
    return el if cubre else None


# ---------------------------------------------------------------- manifiesto

def cargar_manifiesto() -> list[dict]:
    if not MANIFIESTO.exists():
        return []
    return json.loads(MANIFIESTO.read_text(encoding="utf-8"))


def guardar_manifiesto(marcas: list[dict]) -> None:
    marcas = sorted(marcas, key=lambda m: m["id"])
    MANIFIESTO.write_text(json.dumps(marcas, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def luminancia(r: int, g: int, b: int) -> float:
    def c(v: int) -> float:
        v = v / 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)


def contraste(l1: float, l2: float) -> float:
    a, b = max(l1, l2), min(l1, l2)
    return (a + 0.05) / (b + 0.05)


def proporcion_contraste(svg_bytes: bytes, fondo_hex: str, minimo: float = 3.0) -> float:
    """Fracción del contorno exterior del logo con contraste >= minimo frente al color de fondo.

    Solo cuenta los píxeles del logo que tocan el fondo (los vecinos transparentes): un logo con
    placa propia se separa del fondo por el borde de la placa, no por lo que lleva dentro.
    """
    img = renderizar(svg_bytes, alto=200)
    w, h = img.size
    px = img.load()
    hx = fondo_hex.lstrip("#")
    lf = luminancia(int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16))
    total = buenos = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 128:
                continue
            borde = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < w and 0 <= ny < h) or px[nx, ny][3] < 128:
                    borde = True
                    break
            if not borde:
                continue
            total += 1
            if contraste(luminancia(r, g, b), lf) >= minimo:
                buenos += 1
    return buenos / total if total else 0.0
