"""Publica en la versión pdf-lote-28 un PDF que el panel subió como blob (sin commit) y guarda el enlace en la ficha."""
import base64, json, os, re, subprocess, sys

REPO = os.environ["GITHUB_REPOSITORY"]
VERSION = "pdf-lote-28"
blobs = [b.strip() for b in os.environ["BLOB"].split(",") if b.strip()]
slug = os.environ["SLUG"].strip()
if not blobs or len(blobs) > 10 or not all(re.fullmatch(r"[0-9a-f]{40}", b) for b in blobs):
    sys.exit("Archivo no válido.")
if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,150}", slug):
    sys.exit("Libro no válido.")
ficha = f"content/libros/{slug}.json"
if not os.path.isfile(ficha):
    sys.exit(f"No existe {ficha}.")

destino = f"/tmp/{slug}.pdf"
with open(destino, "wb") as f:  # el panel manda el PDF en partes; se unen en orden
    for blob in blobs:
        subprocess.run(["gh", "api", "-H", "Accept: application/vnd.github.raw", f"repos/{REPO}/git/blobs/{blob}"], stdout=f, check=True)
with open(destino, "rb") as f:
    if f.read(5) != b"%PDF-":
        sys.exit("El archivo no es un PDF.")
mb = round(os.path.getsize(destino) / 1048576, 1)
subprocess.run(["gh", "release", "upload", VERSION, destino, "-R", REPO, "--clobber"], check=True)

url = f"https://github.com/{REPO}/releases/download/{VERSION}/{slug}.pdf"
with open(ficha, encoding="utf-8") as f:
    d = json.load(f)
d["k"] = base64.b64encode(url[::-1].encode()).decode()
d["pdf_mb"] = mb
d.pop("pdf", None)
with open(ficha, "w", encoding="utf-8") as f:
    json.dump(d, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(f"Listo: {slug}.pdf ({mb} MB)")
