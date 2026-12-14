"""Une content/libros/*.json en site/data.json para el buscador."""
import json, glob
L = []
for f in sorted(glob.glob("content/libros/*.json")):
    b = json.load(open(f))
    r = b.get("resumen") or b.get("descripcion") or ""
    L.append({"t": b["titulo"], "s": b["slug"], "p": b.get("portada", ""), "a": b.get("autores", []),
              "c": b.get("categorias", []), "r": r[:220], "o": b.get("id_original") or 10**9})
L.sort(key=lambda b: -b["o"])
for b in L: del b["o"]
cats = json.load(open("content/categorias.json")) if glob.glob("content/categorias.json") else []
auts = json.load(open("content/autores.json")) if glob.glob("content/autores.json") else []
json.dump({"libros": L, "categorias": cats, "autores": auts}, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(L), "libros en data.json")
