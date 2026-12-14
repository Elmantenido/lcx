# Catálogo de Libros Cristianos X

Catálogo estático: buscador por título, autor y tema, filtros por categoría y autor, ficha de cada libro y botones de WhatsApp y Telegram.

- Panel de administración: `/admin/`. Se entra con usuario y contraseña de administrador, guardados en las propiedades del script de la hoja de Google (ADMIN_USUARIO, ADMIN_CLAVE, GITHUB_TOKEN). La hoja guarda los cambios en GitHub con esa clave. Pestañas: Libros (editar título, categorías y marca/autor), Peticiones, Métricas, Descargas y clics, Ajustes.
- Peticiones y métricas: se guardan gratis en una hoja de Google con el código de `admin/peticiones-apps-script.gs`. Su dirección va en `config.json` como `peticiones_url`; los estados de las peticiones van en `peticiones.json`. El script público es `extras.js`.
- Agregar un libro o cambiar resumen, portada y enlaces de los grupos: `/admin/cms/` (editor avanzado, inicio de sesión con GitHub).
- Cada libro es un archivo en `content/libros/`; las portadas están en `covers/`.
- Al guardar, GitHub actualiza solo el índice del buscador (`data.json`).
