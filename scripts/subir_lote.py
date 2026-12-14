"""Sube un lote de PDF a su propia versión (Release) 'pdf-lote-NN' y agrega
el enlace de descarga a la ficha de cada libro.
Uso: LOTE=01 python scripts/subir_lote.py"""
import base64, glob, json, os, subprocess, time, urllib.parse, urllib.request

REPO = os.environ["GITHUB_REPOSITORY"]
LOTE = os.environ["LOTE"].zfill(2)
TAG = f"pdf-lote-{LOTE}"
SITIO = "https://libroscristianosx.com"
UA = {"User-Agent": "Mozilla/5.0 catalogo"}
lista = json.load(open(f"scripts/lotes/lote-{LOTE}.json", encoding="utf-8"))

def gh(*a, check=True):
    return subprocess.run(["gh", *a], check=check, capture_output=True, text=True)

# Solo IPv4: a veces la red del servidor no alcanza el sitio por IPv6.
import socket
_gai = socket.getaddrinfo
socket.getaddrinfo = lambda h, p, f=0, *a, **k: _gai(h, p, socket.AF_INET, *a, **k)

def get(url, timeout=120, intentos=5):
    for n in range(intentos):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)
        except OSError:
            if n == intentos - 1:
                raise
            time.sleep(15 * (n + 1))

if gh("release", "view", TAG, "-R", REPO, check=False).returncode != 0:
    gh("release", "create", TAG, "-R", REPO, "--title", f"PDF lote {LOTE}",
       "--notes", f"Libros en PDF del catálogo, lote {LOTE}.")

# Direcciones de los PDF, de 100 en 100, desde la API pública de medios.
urls = {}
ids = sorted({x["doc"] for x in lista})
for k in range(0, len(ids), 100):
    q = ",".join(map(str, ids[k:k + 100]))
    with get(f"{SITIO}/wp-json/wp/v2/media?include={q}&per_page=100&_fields=id,source_url") as r:
        for m in json.load(r):
            urls[m["id"]] = m["source_url"]

# Los PDF de la carpeta protegida de WooCommerce no salen en la API pública.
for k, v in json.load(open("scripts/pdf_privados.json", encoding="utf-8")).items():
    urls.setdefault(int(k), f"{SITIO}/wp-content/uploads/woocommerce_uploads/{v}")

# El enlace va guardado al revés y en base64 ("k") para que no quede a la vista
# en el código ni lo lean los rastreadores. La web lo descifra al hacer clic.
def cifrar(u):
    return base64.b64encode(u[::-1].encode()).decode()

def enlace(libro):
    if libro.get("k"):
        return base64.b64decode(libro["k"]).decode()[::-1]
    return libro.get("pdf", "")

ya = {a["name"] for a in json.loads(gh("release", "view", TAG, "-R", REPO, "--json", "assets").stdout)["assets"]}
os.makedirs("/tmp/pdf", exist_ok=True)
fallos = []
for item in lista:
    slug, doc = item["slug"], item["doc"]
    destino = f"/tmp/pdf/{slug}.pdf"
    try:
        ruta = f"content/libros/{slug}.json"
        if f"{slug}.pdf" in ya and TAG in enlace(json.load(open(ruta, encoding="utf-8"))):
            print(f"YA {slug}", flush=True)
            continue
        url = urls.get(doc)
        if not url:
            raise ValueError(f"sin archivo en medios (doc {doc})")
        url = urllib.parse.quote(url, safe=":/%?=&~+")
        with get(url, 600) as r, open(destino, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                f.write(b)
        with open(destino, "rb") as f:
            if f.read(5) != b"%PDF-":
                raise ValueError("no es un PDF")
        mb = os.path.getsize(destino) / 1048576
        if mb > 1900:
            raise ValueError(f"pasa el límite de 2 GB ({mb:.0f} MB)")
        if f"{slug}.pdf" not in ya:
            for intento in range(3):
                p = gh("release", "upload", TAG, destino, "-R", REPO, "--clobber", check=False)
                if p.returncode == 0:
                    break
                time.sleep(10)
            else:
                raise RuntimeError("subida falló: " + p.stderr.strip()[-200:])
        ruta = f"content/libros/{slug}.json"
        libro = json.load(open(ruta, encoding="utf-8"))
        libro.pop("pdf", None)
        libro["k"] = cifrar(f"https://github.com/{REPO}/releases/download/{TAG}/{slug}.pdf")
        libro["pdf_mb"] = round(mb, 1)
        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(libro, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print(f"OK {slug} {mb:.1f} MB", flush=True)
    except Exception as e:
        print(f"FALLO {slug}: {e}", flush=True)
        fallos.append(slug)
    finally:
        if os.path.exists(destino):
            os.remove(destino)
    time.sleep(0.5)

print(f"Listos {len(lista) - len(fallos)} de {len(lista)}")
if fallos:
    print("Fallaron:", ", ".join(fallos))

# Pasa al formato oculto cualquier libro que aún tenga el enlace a la vista.
for ruta in glob.glob("content/libros/*.json"):
    libro = json.load(open(ruta, encoding="utf-8"))
    if libro.get("pdf"):
        libro["k"] = cifrar(libro.pop("pdf"))
        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(libro, f, ensure_ascii=False, indent=1)
            f.write("\n")
