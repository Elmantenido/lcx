"""Copia a peticiones.json los pedidos de libros que el catálogo manda a GoatCounter como eventos «peticion/...».

La clave de la API de GoatCounter llega como secreto del repositorio (GOATCOUNTER_API); nunca se escribe en archivos.
peticiones.json guarda: lista (pedidos), estados (lo que marcas en el panel), gc_ultimo (último id leído) y gc_estado.
"""
import json, os, re, sys, time, urllib.request, urllib.error
from datetime import datetime, timezone

RUTA = "peticiones.json"
cfg = json.load(open("config.json", encoding="utf-8"))
codigo = cfg.get("goatcounter", "")
try:
    p = json.load(open(RUTA, encoding="utf-8"))
except (FileNotFoundError, ValueError):
    p = {}
p.setdefault("estados", {})
p.setdefault("lista", [])
antes = json.dumps(p, sort_keys=True)
ahora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def guardar():
    if json.dumps(p, sort_keys=True) != antes:
        with open(RUTA, "w", encoding="utf-8") as f:
            json.dump(p, f, ensure_ascii=False, indent=1)
            f.write("\n")


clave = os.environ.get("GOATCOUNTER_API", "").strip()
if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,49}", codigo or ""):
    p["gc_estado"] = "sin_goatcounter"; guardar(); sys.exit(0)
if not clave:
    p["gc_estado"] = "falta_clave"; guardar(); print("Falta el secreto GOATCOUNTER_API."); sys.exit(0)

ultimo = int(p.get("gc_ultimo") or 0)
vistos = {x["id"] for x in p["lista"]}
nuevos = 0
for _ in range(50):
    req = urllib.request.Request(f"https://{codigo}.goatcounter.com/api/v0/paths?limit=200&after={ultimo}",
                                 headers={"Authorization": "Bearer " + clave, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        p["gc_estado"] = {401: "clave_invalida", 403: "clave_sin_permiso"}.get(e.code, f"error_{e.code}")
        guardar(); print("GoatCounter respondió", e.code); sys.exit(0)
    for x in d.get("paths") or []:
        ultimo = max(ultimo, int(x["id"]))
        m = re.fullmatch(r"peticion/([md])-([0-9a-z]{6,12})-[0-9a-z]{1,12}", x.get("path", ""))
        titulo = re.sub(r"\s+", " ", str(x.get("title") or "")).strip()[:150]
        if not m or not titulo or x["path"] in vistos:
            continue
        try:
            fecha = datetime.fromtimestamp(int(m.group(2), 36) / 1000, timezone.utc)
            if abs((fecha - datetime.now(timezone.utc)).days) > 400:
                raise ValueError
            fecha = fecha.strftime("%Y-%m-%dT%H:%M:%SZ")
        except (ValueError, OverflowError, OSError):
            fecha = ahora
        p["lista"].append({"id": x["path"], "fecha": fecha, "titulo": titulo, "dv": "mobile" if m.group(1) == "m" else "desktop"})
        vistos.add(x["path"]); nuevos += 1
    if not d.get("more"):
        break
    time.sleep(0.3)

p["lista"].sort(key=lambda x: x["fecha"])
p["gc_ultimo"] = ultimo
p["gc_estado"] = "ok"
if nuevos or "gc_actualizado" not in p:
    p["gc_actualizado"] = ahora
guardar()
print(f"{nuevos} pedidos nuevos")
