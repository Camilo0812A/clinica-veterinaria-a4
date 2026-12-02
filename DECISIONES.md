# Decisiones · Clínica Veterinaria A4

**Equipo:** David Camilo Colmenares Hernández, Yender Melgarejo y Juan David Valbuena Correa.

## 1. Cómo comprobamos quién puede hacer qué

Usamos Google con Firebase para no recibir contraseñas. React obtiene el ID token con `getIdToken()` y lo manda por HTTPS en `Authorization: Bearer`, sin guardarlo a mano ni ponerlo en la URL. Django comprueba la firma, el vencimiento, el proyecto, el emisor, el UID y el proveedor Google. Identificamos a cada persona por su UID, no por su correo, y creamos su usuario de Django sin contraseña utilizable.

Dejamos la lectura pública porque el ejercicio lo pide. Para escribir hay que autenticarse (si falta el token o no es válido, **401**). Al crear, Django asigna `creado_por` a partir del usuario identificado por el token verificado. Si alguien intenta editar, borrar o cancelar un registro ajeno, la API lo rechaza con **403**. Los botones de React solo ayudan a mostrar lo permitido. El admin conserva su sesión de Django y su protección CSRF. Restringimos CORS al frontend autorizado; CORS no reemplaza los permisos.

## 2. Qué guardamos y dónde

| Tipo | Qué es y dónde va |
| --- | --- |
| **Secreto** | `SECRET_KEY`, `DATABASE_URL` y contraseña del superusuario: variables en Render y, si se necesitan en local, en `backend/.env` ignorado por Git. Los tokens de prueba van en variables secretas locales de Bruno, no en la colección. |
| **No secreto** | `VITE_API_URL` y `VITE_FIREBASE_*` van en Vercel o en el `.env` local del frontend. En Render configuramos `FIREBASE_PROJECT_ID` y `CORS_ALLOWED_ORIGINS`; ahí `DEBUG` queda apagado. En Git dejamos los nombres en `.env.example`. |

La `SECRET_KEY` escrita en `settings.py` solo es un respaldo de desarrollo; en Render la app no arranca si falta la variable. La `apiKey` de Firebase es visible en el JavaScript: identifica el proyecto, pero no concede permisos. Firebase limita los dominios de inicio de sesión y Django verifica el token antes de autorizar una escritura.

## 3. Qué le corregimos al agente

El agente probó con un token simulado y todo pasaba, pero con un inicio de sesión real las peticiones devolvían **401**. En el [PR #29](https://github.com/Camilo0812A/clinica-veterinaria-a4/pull/29) cambiamos `firebase-admin` por `google-auth`, que verifica con los certificados públicos de Google sin una cuenta de servicio. Desde entonces dejamos como regla probar cada cambio de autenticación con un login real. También corregimos nuestra lectura del verificador: un POST vacío sin token debe dar **401**; el **400** corresponde al cuerpo inválido después de autenticarse.

**Límites:** En una clínica real no dejaríamos públicos el documento, teléfono ni correo del propietario. También limitaríamos el borrado en cascada, porque puede eliminar citas de otros creadores.
