"""Vuelve a bajar las portadas de los libros que quedaron sin portada.
Toma la imagen principal del producto en la web (Store API) y la guarda en covers/.
Codifica bien los nombres de archivo con tildes o signos (¿ ¡ –), que fallaban antes."""
import json, os, io, glob, time, urllib.request, urllib.parse, sys
from PIL import Image
API = "https://libroscristianosx.com/wp-json/wc/store/v1/products"
UA = {"User-Agent": "catalogo-export/1.0"}

def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(5 * (i + 1))

def segura(url):
    p = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(urllib.parse.unquote(p.path)), p.query, ""))

faltan = []
for f in sorted(glob.glob("content/libros/*.json")):
    d = json.load(open(f, encoding="utf-8"))
    if not d.get("portada") or not os.path.exists(d["portada"]): faltan.append((f, d))
print("sin portada:", len(faltan))
ok, sin_img, error = [], [], []
for f, d in faltan:
    s = d["slug"]
    try:
        r = json.loads(get(API + "?slug=" + urllib.parse.quote(s)))
        imgs = r[0].get("images") if r else []
        if not imgs: sin_img.append(s); print("SIN IMAGEN EN LA WEB", s); continue
        b = get(segura(imgs[0]["src"]))
        im = Image.open(io.BytesIO(b)).convert("RGB"); im.thumbnail((320, 480))
        dest = f"covers/{s}.jpg"
        im.save(dest, "JPEG", quality=78, optimize=True, progressive=True)
        d["portada"] = dest
        json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        ok.append(s); print("OK", s, im.size)
    except Exception as e:
        error.append(s); print("FALLO", s, e)
    time.sleep(0.3)
json.dump({"arregladas": ok, "sin_imagen_en_web": sin_img, "fallaron": error},
          open("content/informe-portadas.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"LISTO arregladas {len(ok)} | sin imagen en la web {len(sin_img)} | fallaron {len(error)}")
