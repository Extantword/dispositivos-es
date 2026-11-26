"""Arma ../slides.html a partir de la plantilla (mismo esquema que la presentación de MCMC hamiltoniano).

    python3 slides_src/build.py

Incrusta {{CSS:nombre}} → nombre.css, {{JS:nombre}} → nombre.js y las fuentes (fonts.css),
para que la presentación sea un solo archivo que funciona sin internet.
"""
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parent / 'slides.html'


def main():
    p = (AQUI / 'plantilla.html').read_text(encoding='utf-8')
    p = re.sub(r'\{\{CSS:([\w-]+)\}\}', lambda m: (AQUI / f'{m.group(1)}.css').read_text(encoding='utf-8'), p)
    p = re.sub(r'\{\{JS:([\w-]+)\}\}', lambda m: (AQUI / f'{m.group(1)}.js').read_text(encoding='utf-8'), p)
    p = p.replace('{{FUENTES}}', (AQUI / 'fonts.css').read_text(encoding='utf-8'))
    SALIDA.write_text(p, encoding='utf-8')
    print(f'{SALIDA.name}: {SALIDA.stat().st_size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
