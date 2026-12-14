"""Descarga los PDF de la lista, los sube como archivos de la versión 'pdf'
y agrega el enlace de descarga a la ficha de cada libro."""
import json, os, subprocess, sys, time, urllib.request

REPO = os.environ["GITHUB_REPOSITORY"]
TAG = "pdf"
lista = json.load(open("scripts/pdf-prueba.json", encoding="utf-8"))

def gh(*a, check=True):
    return subprocess.run(["gh", *a], check=check, capture_output=True, text=True)

if gh("release", "view", TAG, "-R", REPO, check=False).returncode != 0:
    gh("release", "create", TAG, "-R", REPO, "--title", "Libros en PDF",
       "--notes", "Archivos PDF del catálogo.")

os.makedirs("/tmp/pdf", exist_ok=True)
fallos = []
for item in lista:
    slug, url = item["slug"], item["url"]
    destino = f"/tmp/pdf/{slug}.pdf"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 catalogo"})
        with urllib.request.urlopen(req, timeout=300) as r, open(destino, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                f.write(b)
        with open(destino, "rb") as f:
            if f.read(5) != b"%PDF-":
                raise ValueError("no es un PDF")
        gh("release", "upload", TAG, destino, "-R", REPO, "--clobber")
        mb = os.path.getsize(destino) / 1048576
        ruta = f"content/libros/{slug}.json"
        libro = json.load(open(ruta, encoding="utf-8"))
        libro["pdf"] = f"https://github.com/{REPO}/releases/download/{TAG}/{slug}.pdf"
        libro["pdf_mb"] = round(mb, 1)
        with open(ruta, "w", encoding="utf-8") as f:
            json.dump(libro, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print(f"OK {slug} {mb:.1f} MB", flush=True)
        os.remove(destino)
    except Exception as e:
        print(f"FALLO {slug}: {e}", flush=True)
        fallos.append(slug)
    time.sleep(0.5)

print(f"Listos {len(lista) - len(fallos)} de {len(lista)}")
if fallos:
    print("Fallaron:", ", ".join(fallos))
