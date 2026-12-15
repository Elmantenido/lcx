"""Descarga libros, categorías y autores (marcas) de la API pública de WooCommerce
y guarda un archivo JSON por libro en content/libros, más las portadas en covers/."""
import json, os, re, sys, time, io, html, urllib.request, urllib.parse
from html.parser import HTMLParser
from PIL import Image

SITE = os.environ.get("SITE", "https://libroscristianosx.com")
UA = {"User-Agent": "catalogo-export/1.0"}
OUT = "content/libros"; COV = "covers"
os.makedirs(OUT, exist_ok=True); os.makedirs(COV, exist_ok=True)

def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read(), dict(r.headers)
        except Exception as e:
            print("reintento", i + 1, url, e, flush=True); time.sleep(3 * (i + 1))
    raise SystemExit("falló " + url)

class Txt(HTMLParser):
    """HTML -> texto con párrafos y viñetas '- '."""
    def __init__(s): super().__init__(); s.o = []; s.cur = ""
    def flush(s):
        t = re.sub(r"\s+", " ", s.cur).strip()
        if t: s.o.append(t)
        s.cur = ""
    def handle_starttag(s, tag, a):
        if tag in ("p", "div", "br", "h1", "h2", "h3", "h4", "ul", "ol", "tr"): s.flush()
        if tag == "li": s.flush(); s.cur = "- "
    def handle_endtag(s, tag):
        if tag in ("p", "div", "li", "h1", "h2", "h3", "h4", "ul", "ol", "tr"): s.flush()
    def handle_data(s, d): s.cur += d
def txt(h):
    p = Txt(); p.feed(h or ""); p.flush()
    return "\n\n".join(x for x in p.o if x != "-").replace("\n\n- ", "\n- ")

def pages(path):
    out, page = [], 1
    while True:
        b, h = get(f"{SITE}/wp-json/wc/store/v1/{path}{'&' if '?' in path else '?'}per_page=100&page={page}")
        d = json.loads(b); out += d
        total = int(h.get("X-WP-TotalPages") or h.get("x-wp-totalpages") or 1)
        print(path, "página", page, "de", total, flush=True)
        if page >= total or not d: return out
        page += 1; time.sleep(0.5)

prods = pages("products?orderby=date&order=desc")
cats = pages("products/categories?")
try: brands = pages("products/brands?")
except SystemExit: brands = []

json.dump([{"nombre": html.unescape(c["name"]), "slug": c["slug"], "descripcion": txt(c.get("description", "")),
            "libros": c.get("count", 0)} for c in cats], open("content/categorias.json", "w"), ensure_ascii=False, indent=1)
json.dump([{"nombre": html.unescape(c["name"]), "slug": c["slug"], "descripcion": txt(c.get("description", "")),
            "libros": c.get("count", 0)} for c in brands], open("content/autores.json", "w"), ensure_ascii=False, indent=1)
if brands:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from fotos_autores import fotos
    fotos(brands)

def pick(img):
    best, bw = img["src"], 10**9
    for part in (img.get("srcset") or "").split(","):
        m = re.match(r"\s*(\S+)\s+(\d+)w", part)
        if m and 300 <= int(m.group(2)) < bw: best, bw = m.group(1), int(m.group(2))
    return best

sin_portada, sin_desc = [], []
for n, p in enumerate(prods, 1):
    if p["slug"] == "dona-y-ayuda-a-mantener-el-sitio-web":
        continue  # la donación va como botón arriba, no como ficha
    slug = p["slug"]; f = f"{OUT}/{slug}.json"
    corto, largo = txt(p.get("short_description")), txt(p.get("description"))
    portada = ""
    if p.get("images"):
        dest = f"{COV}/{slug}.jpg"
        if not os.path.exists(dest):
            try:
                b, _ = get(pick(p["images"][0]), 3)
                im = Image.open(io.BytesIO(b)).convert("RGB"); im.thumbnail((320, 480))
                im.save(dest, "JPEG", quality=78, optimize=True, progressive=True)
                time.sleep(0.2)
            except BaseException as e:
                print("sin portada", slug, e, flush=True); dest = ""
        portada = dest
    if not portada: sin_portada.append(slug)
    if not (corto or largo): sin_desc.append(slug)
    json.dump({"titulo": html.unescape(p["name"]), "slug": slug, "portada": portada,
               "autores": [html.unescape(b["name"]) for b in p.get("brands", [])],
               "categorias": [html.unescape(c["name"]) for c in p.get("categories", [])],
               "etiquetas": [html.unescape(t["name"]) for t in p.get("tags", [])],
               "resumen": corto, "descripcion": largo, "id_original": p["id"]},
              open(f, "w"), ensure_ascii=False, indent=1)
    if n % 100 == 0: print("libros", n, "de", len(prods), flush=True)

json.dump({"libros": len(prods), "categorias": len(cats), "autores": len(brands),
           "sin_portada": sin_portada, "sin_descripcion": sin_desc}, open("content/informe-exportacion.json", "w"), ensure_ascii=False, indent=1)
print("LISTO", len(prods), "libros;", len(sin_portada), "sin portada;", len(sin_desc), "sin descripción")
