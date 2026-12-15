# Catálogo de Libros Cristianos X

Catálogo estático: buscador por título, autor y tema, filtros por categoría y autor, ficha de cada libro y botones de WhatsApp y Telegram.

- Panel de administración: `/admin/`. Se entra con usuario y contraseña. La primera vez se pega una clave de GitHub (fine-grained, solo este repositorio, Contents en lectura y escritura), que queda cifrada con la contraseña (PBKDF2-SHA256 600 000 iteraciones + AES-GCM) en `admin/acceso.json`. Así se entra con usuario y contraseña desde cualquier equipo; la contraseña debe tener al menos 14 caracteres. Pestañas: Libros (buscar, editar título, categorías y marca/autor, subir el PDF), Peticiones, Métricas, Descargas y clics, Ajustes. El PDF se envía como blob sin commit , el panel deja un aviso en `admin/cola/` y el flujo `pdf-cola.yml` lo publica en la versión pdf-lote-28 y guarda el enlace en la ficha.
- Peticiones (opcional): se guardan gratis en una hoja de Google con el código de `admin/peticiones-apps-script.gs`. Visitas, descargas y clics van a GoatCounter (`goatcounter` en `config.json`). La dirección de la hoja va en `config.json` como `peticiones_url`; los estados de las peticiones van en `peticiones.json`. El script público es `extras.js`.
- Agregar un libro o cambiar resumen, portada y enlaces de los grupos: `/admin/cms/` (editor avanzado, inicio de sesión con GitHub).
- Cada libro es un archivo en `content/libros/`; las portadas están en `covers/`.
- Al guardar, GitHub actualiza solo el índice del buscador (`data.json`).

## Peticiones sin hoja
El botón «Pedir un libro» manda cada pedido a GoatCounter como evento `peticion/...` (sin claves en el sitio).
El flujo `peticiones.yml` (cada 30 min o al pulsar «Actualizar» en el panel) lee la API de GoatCounter con el secreto
`GOATCOUNTER_API` y guarda los pedidos en `peticiones.json` (`lista` + `estados`). El panel los muestra y marca ahí mismo.

## Donar con Ko-fi
`config.json` → `kofi: {usuario, modo: pagina|ventana|widget, texto}`. Se edita en la pestaña Donaciones del panel.
