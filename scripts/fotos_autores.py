"""Fotos de los autores, igual que en libroscristianosx.com (fragmento 28):
la foto es la imagen de la marca (autor) en WooCommerce. Se guarda en covers/autores/<slug>.jpg
y content/autores.json recibe el campo "foto". Los autores sin foto quedan sin el campo;
el catálogo usa entonces la portada de su libro más nuevo, o sus iniciales."""
import json, os, io, time, urllib.request
from PIL import Image

SITE = os.environ.get("SITE", "https://libroscristianosx.com")
UA = {"User-Agent": "catalogo-export/1.0"}
DIR = "covers/autores"


def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read(), dict(r.headers)
        except Exception as e:
            print("reintento", i + 1, url, e, flush=True); time.sleep(5 * (i + 1))
    raise SystemExit("falló " + url)


def marcas():
    out, page = [], 1
    while True:
        b, h = get(f"{SITE}/wp-json/wc/store/v1/products/brands?per_page=100&page={page}")
        d = json.loads(b); out += d
        total = int(h.get("X-WP-TotalPages") or h.get("x-wp-totalpages") or 1)
        if page >= total or not d: return out
        page += 1; time.sleep(0.5)


def fotos(brands=None):
    brands = brands if brands is not None else marcas()
    os.makedirs(DIR, exist_ok=True)
    con = {}
    for m in brands:
        img = m.get("image") or {}
        src = img.get("thumbnail") or img.get("src") if isinstance(img, dict) else None
        if not src: continue
        dest = f"{DIR}/{m['slug']}.jpg"
        try:
            b, _ = get(img.get("src") or src, 3)
            im = Image.open(io.BytesIO(b)).convert("RGB"); im.thumbnail((200, 200))
            im.save(dest, "JPEG", quality=82, optimize=True, progressive=True)
            con[m["slug"]] = dest
        except BaseException as e:
            print("sin foto", m["slug"], e, flush=True)
    auts = json.load(open("content/autores.json"))
    ids = {m["slug"]: m.get("id") for m in brands}
    for a in auts:
        if ids.get(a["slug"]): a["id"] = ids[a["slug"]]
        if a["slug"] in con: a["foto"] = con[a["slug"]]
        else: a.pop("foto", None)
    json.dump(auts, open("content/autores.json", "w"), ensure_ascii=False, indent=1)
    print(len(con), "autores con foto")


if __name__ == "__main__":
    fotos()
