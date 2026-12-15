#!/usr/bin/env bash
# Instala las herramientas de la Logoteca en un entorno Ubuntu 24.04 (Claude Code en la nube).
# Idempotente: se puede ejecutar en cada arranque. Todo gratuito y de código abierto.
set -euo pipefail

SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"

# Sistema: potrace (vectorizar a una tinta), ghostscript (EPS/AI a PDF),
# poppler-utils (PDF a SVG con pdftocairo), librsvg2-bin (rsvg-convert, SVG a PNG para hojas de contacto).
need_apt=()
command -v potrace       >/dev/null || need_apt+=(potrace)
command -v gs            >/dev/null || need_apt+=(ghostscript)
command -v pdftocairo    >/dev/null || need_apt+=(poppler-utils)
command -v rsvg-convert  >/dev/null || need_apt+=(librsvg2-bin)
if [ ${#need_apt[@]} -gt 0 ]; then
  $SUDO apt-get update -qq
  DEBIAN_FRONTEND=noninteractive $SUDO apt-get install -y -qq --no-install-recommends "${need_apt[@]}"
fi

# Python: lxml (leer y reescribir SVG), jsonschema (validar el manifiesto),
# Pillow (hojas de contacto), vtracer (vectorizar en color, último recurso).
python3 -m pip install --quiet --disable-pip-version-check --break-system-packages \
  "lxml>=5" "jsonschema>=4" "Pillow>=10" "vtracer==0.6.*"

# Node: SVGO (optimizar SVG). Versión fijada para que el resultado sea siempre el mismo.
command -v svgo >/dev/null && svgo --version | grep -q '^4\.' || npm install -g --silent svgo@4

echo "Versiones instaladas:"
potrace --version | head -1
gs --version | sed 's/^/ghostscript /'
pdftocairo -v 2>&1 | head -1
rsvg-convert --version
echo "svgo $(svgo --version)"
python3 -c "import lxml.etree as e, jsonschema, PIL, vtracer; print('lxml', '.'.join(map(str, e.LXML_VERSION)), '| jsonschema', __import__('importlib.metadata').metadata.version('jsonschema'), '| Pillow', PIL.__version__, '| vtracer ok')"
