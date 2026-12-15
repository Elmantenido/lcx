"""Baja un PDF desde un enlace público y lo sube a una versión (Release).
Uso en Actions: ENLACE, NOMBRE y VERSION como variables de entorno."""
import os, re, subprocess, sys, urllib.parse, urllib.request

REPO = os.environ["GITHUB_REPOSITORY"]
enlace = os.environ["ENLACE"].strip()
nombre = os.environ["NOMBRE"].strip()
version = os.environ["VERSION"].strip() or "pdf-lote-28"

if not nombre.lower().endswith(".pdf"):
    nombre += ".pdf"
if not re.fullmatch(r"[a-z0-9][a-z0-9-]*\.pdf", nombre):
    sys.exit(f"Nombre no válido: {nombre}. Usa minúsculas, números y guiones, por ejemplo mi-libro.pdf")
if not re.fullmatch(r"[A-Za-z0-9._-]+", version):
    sys.exit(f"Versión no válida: {version}")

def directo(url):
    """Convierte enlaces de compartir de Google Drive y Dropbox en descarga directa."""
    p = urllib.parse.urlparse(url)
    host = p.netloc.lower()
    if "drive.google.com" in host or "docs.google.com" in host:
        m = re.search(r"/d/([A-Za-z0-9_-]+)", p.path)
        fid = m.group(1) if m else urllib.parse.parse_qs(p.query).get("id", [None])[0]
        if fid:
            return f"https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t"
    if "dropbox.com" in host:
        q = urllib.parse.parse_qs(p.query, keep_blank_values=True)
        q.pop("dl", None)
        q["dl"] = ["1"]
        return urllib.parse.urlunparse(p._replace(query=urllib.parse.urlencode(q, doseq=True)))
    return url

url = directo(enlace)
if not url.startswith("https://"):
    sys.exit("El enlace debe empezar con https://")
print("Bajando:", url, flush=True)

destino = f"/tmp/{nombre}"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 catalogo"})
with urllib.request.urlopen(req, timeout=600) as r, open(destino, "wb") as f:
    while True:
        b = r.read(1 << 20)
        if not b:
            break
        f.write(b)

with open(destino, "rb") as f:
    if f.read(5) != b"%PDF-":
        sys.exit("Lo que se bajó no es un PDF. Revisa que el enlace sea público y apunte al archivo.")

mb = os.path.getsize(destino) / 1048576
subprocess.run(["gh", "release", "upload", version, destino, "-R", REPO, "--clobber"], check=True)
print(f"Listo: {nombre} ({mb:.1f} MB) en la versión {version}")
print(f"https://github.com/{REPO}/releases/download/{version}/{nombre}")
