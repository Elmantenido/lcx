"""Une content/libros/*.json en data.json para el buscador.
Crea también descr.json: hasta 60 palabras clave de la descripción de cada libro
(resumen dos veces + descripción), en el mismo orden que data.json.
Es la misma regla que usa el buscador de libroscristianosx.com (fragmento 112)."""
import datetime
import json, glob, re, unicodedata

STOP = set("""para como pero sino porque cuando donde desde hasta entre sobre tras ante bajo segun sin con contra hacia durante mediante esta este esto estos estas ese esa eso esos esas aquel aquella aquello cada todo toda todos todas otro otra otros otras mismo misma mismos mismas tambien tampoco ademas solo aunque mientras entonces luego despues antes ahora aqui alli asi bien muy mucho mucha muchos muchas poco poca pocos pocas mas menos tanto tanta tantos tantas casi siempre nunca nada algo alguien alguno alguna algunos algunas ninguno ninguna cual cuales quien quienes cuyo cuya cuyos cuyas sera seran fueron fuera fueran sido siendo tiene tienen tenia tener hace hacen hacer hecho puede pueden poder debe deben deber esta estan estaba estar sean ser haber habia hay han hemos sus nuestro nuestra nuestros nuestras vuestro usted ustedes ellos ellas nosotros libro libros autor autora lectura lector lectores lee leer pagina paginas capitulo capitulos parte partes edicion texto obra obras tema temas forma manera vida dios cristo jesus cristiano cristiana cristianos cristianas biblia biblico biblica biblicos biblicas iglesia senor resena equipo editorial guia contenido preguntas frecuentes relacionados ideal quien quiere quieren""".split())


def plano(t):
    t = unicodedata.normalize("NFD", re.sub(r"<[^>]+>", " ", str(t or "")).lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", t)


def claves(b, maximo=60):
    salta = STOP | set(plano(b.get("titulo")).split())
    f = {}
    texto = " ".join([b.get("resumen") or "", b.get("resumen") or "", b.get("descripcion") or ""])
    for w in plano(texto).split():
        if len(w) < 4 or w in salta or w.isdigit():
            continue
        f[w] = f.get(w, 0) + 1
    return " ".join(sorted(f, key=lambda w: -f[w])[:maximo])


L = []
for f in sorted(glob.glob("content/libros/*.json")):
    b = json.load(open(f))
    r = b.get("resumen") or b.get("descripcion") or ""
    L.append({"t": b["titulo"], "s": b["slug"], "p": b.get("portada", ""), "a": b.get("autores", []),
              "c": b.get("categorias", []), "r": r[:220], "o": b.get("id_original") or 10**9, "d": claves(b)})
    if b.get("publicado"):  # libro nuevo del panel: va primero en el inicio durante 30 minutos
        try:
            L[-1]["n"] = int(datetime.datetime.fromisoformat(b["publicado"].replace("Z", "+00:00")).timestamp())
        except ValueError:
            pass
L.sort(key=lambda b: -b["o"])
D = []
for b in L:
    del b["o"]
    D.append(b.pop("d"))
cats = json.load(open("content/categorias.json")) if glob.glob("content/categorias.json") else []
auts = json.load(open("content/autores.json")) if glob.glob("content/autores.json") else []
json.dump({"libros": L, "categorias": cats, "autores": auts}, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump({"n": len(D), "d": D}, open("descr.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(L), "libros en data.json y descr.json")
