# Bosque de Luz · Mi árbol navideño

Experiencia navideña original para crear un árbol personal, compartirlo y recibir regalos con cartas. Interfaz adaptada a celular, dibujo dinámico del pino en Canvas, decoración personalizable, apertura desde hoy o en una fecha elegida y recuperación mediante código privado.

## Uso
1. Crea tu árbol y guarda tu código de acceso en un lugar seguro.
2. Comparte únicamente el enlace público del árbol.
3. Las visitas pueden dejar un regalo y su carta. Solo quien tenga el código privado puede leer las cartas cuando llegue la fecha de apertura.
4. Actualiza la lista de regalos desde tu árbol.

## Arquitectura
- **GitHub Pages:** interfaz estática (HTML, CSS, JS), sin credenciales.
- **Cloudflare Worker / ChatGPT Sites:** API HTTPS y almacenamiento D1 mediante `worker/index.js` y `drizzle/0000_init.sql`.
- Los códigos de propietario son aleatorios y se almacenan únicamente como hashes SHA-256 en la base de datos. El código se conserva en el navegador de quien crea el árbol; no se publica en la URL.
- El API público solo devuelve el número de regalos, sus identificadores y envoltorios, nunca el remitente ni la carta. La API privada verifica el código y la fecha en el servidor.
- Los mensajes no están en el repositorio. El servicio administra su almacenamiento; no es cifrado de extremo a extremo. Evita incluir información sensible.
- Máximo 200 regalos por árbol. No se incluyen cuentas, contraseña de recuperación alternativa, moderación automática ni notificaciones.

## Desarrollo y despliegue
`npm run build` genera `dist/server/index.js` con los archivos estáticos embebidos y copia el esquema de D1. En GitHub Pages usa la raíz de la rama main. `config.js` apunta al backend de producción desde GitHub Pages. Para desplegar otro backend, sustituir esa dirección, el origen autorizado en el Worker y la configuración de D1. El proyecto está pensado para un uso personal/de temporada.

`npm test` verifica sintaxis e invariantes básicas del API con SQLite local.
