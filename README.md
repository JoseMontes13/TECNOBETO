# TECNOBETO

## Abrir en Visual Studio Code

Abre la carpeta que contiene package.json. Con Node.js 24 y PowerShell ejecuta

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre la dirección local de Vite. Sin credenciales, src/local.json proporciona el catálogo, el proyecto del portal y un artículo editorial. No se guardan mensajes ni se habilitan cuentas o cobros en ese modo. Las rutas internas usan #, por ejemplo /#Aplicaciones.

Para comprobar la versión de producción ejecuta `npm.cmd run build` y después `node test.mjs`. La prueba requiere Edge y el catálogo inicial sin credenciales. Usa Playwright con dos anchos de pantalla. Para revisar dist manualmente ejecuta `npm.cmd run preview`.

## Conectar servicios

Copia .env.example a .env en tu equipo. No subas .env. Vite incluye en el navegador todas las variables VITE_.

1. Crea un proyecto Supabase vacío. Ejecuta supabase.sql una sola vez en SQL Editor. Define VITE_SUPABASE_URL y VITE_SUPABASE_KEY con la URL y la clave pública del proyecto. Guarda SUPABASE_SERVICE_ROLE_KEY exclusivamente en el entorno de las funciones de servidor.
2. Activa autenticación por correo, confirmación de registro y envío SMTP. Configura Site URL con la raíz del sitio activo y autoriza la dirección local de pruebas. Verifica registro, recuperación y cambio de contraseña con una cuenta de prueba.
3. Tras verificar tu correo, asigna el rol administrativo en SQL Editor reemplazando el valor de ejemplo.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"role":"admin"}'::jsonb
where id = 'UUID_DE_TU_CUENTA'::uuid;
```

Cierra sesión y vuelve a entrar. Abre Cuenta → Administración. Comprueba con otra cuenta que no pueda leer mensajes ni editar contenido. RLS limita ventas y licencias al propietario y publica las fichas de productos, proyectos, artículos, descargas y empresa. Nunca guardes secretos en esas fichas. Los formularios de administración escriben directamente en Supabase. El listado de usuarios se limita a 1000 y el contenido al límite de filas de la API.

4. Ejecuta `npx netlify-cli dev` desde la raíz para probar funciones, contacto y compras. Ajusta SITE_URL a la URL de Netlify Dev sin barra final. Vite por sí solo sirve la interfaz. El formulario guarda solicitudes en Mensaje. No envía notificaciones de correo.

## Completar el contenido

- Edita Empresa para añadir soporte, whatsapp con código internacional solo en dígitos, redes con HTTPS y textos legales revisados. Los canales sin datos permanecen ocultos.
- En Producto edita ByteTranslate. Añade logo, capturas HTTPS separadas por comas sin espacios, funciones separadas por comas, requisitos, versión, historial, URL HTTPS de demo y precio con moneda. Usa el ID de fila byte para vincular licencias y descargas. El catálogo se ordena por creación y muestra hasta tres productos en portada.
- Crea una Descarga por archivo con categoría, versión, tamaño con unidad, fecha y sistema. Para recursos públicos utiliza url HTTPS. Para PRO crea el bucket privado pro en Storage, sin lectura pública. Sube el archivo y configura producto con el ID de fila y archivo con la ruta interna. Deja url vacía. La función exige licencia activa y emite un enlace de dos minutos.
- En Blog usa sí en destacado para priorizar el artículo. Los textos admiten saltos de línea. Imágenes y enlaces externos usan HTTPS.
- El panel cuenta registros por tipo. Editar o eliminar una venta solo afecta al registro local. No realiza reembolsos en Stripe. Evita borrar ventas y licencias emitidas. Para retirar acceso cambia estado a revocada. La aplicación de escritorio necesitará su propia integración para validar la clave durante la activación.

## Stripe en modo de prueba

1. Crea un producto y un precio de pago único. Guarda STRIPE_SECRET_KEY en el servidor. Configura priceId con el identificador price_ del precio y comprueba que el precio mostrado coincida. Stripe determina el importe final. Para descuentos crea un código de promoción en Stripe y registra en Cupón el codigo de usuario y promotionId correspondiente de Stripe.
2. Registra en Stripe el destino HTTPS de tu sitio con la ruta `/.netlify/functions/api?a=hook`. Suscribe checkout.session.completed y checkout.session.async_payment_succeeded. Guarda el secreto de firma en STRIPE_WEBHOOK_SECRET. En local puedes reenviar eventos con Stripe CLI usando `stripe listen --forward-to "http://localhost:8888/.netlify/functions/api?a=hook"` y el secreto de esa sesión.
3. Con un usuario verificado prueba cancelar, pagar y reenviar el mismo evento. Comprueba en Cuenta que haya solo una venta y una licencia por sesión pagada. Actualiza la página si el webhook llega después del regreso. Los importes se almacenan en unidades mínimas. Prueba una descarga con otra cuenta sin licencia. Gestiona devoluciones en Stripe y revoca manualmente la licencia cuando corresponda.

## Publicar en Netlify

Importa el repositorio desde Netlify con la raíz del proyecto como base. netlify.toml declara npm run build y dist. El código de servidor está en netlify/functions/api.ts. Configura las variables públicas para compilación y funciones, las demás solo para funciones. Define SITE_URL con el dominio HTTPS definitivo sin barra final. Actualiza las URL de Supabase y Stripe. Vuelve a desplegar al cambiar variables.

Antes de aceptar pagos reales revisa textos legales, configura límites de solicitudes para contacto, prueba RLS y pagos de extremo a extremo, verifica el instalador y sustituye los secretos, webhook y precios de prueba por los del entorno de producción. No se incluyen binarios ni credenciales.
