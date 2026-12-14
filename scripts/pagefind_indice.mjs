// Crea el índice de Pagefind (carpeta pagefind/) con el texto completo de cada libro,
// para que el buscador encuentre también palabras de las descripciones.
import * as pagefind from "pagefind";
import { readFileSync, readdirSync, rmSync } from "node:fs";

const limpiar = (t) => String(t || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const { index } = await pagefind.createIndex({ forceLanguage: "es" });
const dir = "content/libros";
let n = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const b = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  const autores = (b.autores || []).join(", ");
  // El título y el autor van primero y repetidos para que pesen más que la descripción.
  const texto = [b.titulo, b.titulo, autores, autores, (b.categorias || []).join(", "), limpiar(b.resumen), limpiar(b.descripcion)].join("\n");
  await index.addCustomRecord({
    url: `/#${b.slug}`,
    content: texto,
    language: "es",
    meta: { title: b.titulo, s: b.slug },
    filters: { categoria: b.categorias || [], autor: b.autores || [] },
  });
  n++;
}
rmSync("pagefind", { recursive: true, force: true });
await index.writeFiles({ outputPath: "pagefind" });
await pagefind.close();
console.log(`${n} libros en el índice de Pagefind`);
