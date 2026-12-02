# Proyecto
Clínica veterinaria (grupo A4, Programación Web UFPS). API en `backend/` (Django, DRF, django-filter, drf-spectacular; Postgres en Render). Página en `frontend/` (React + Vite + React Router; Vercel). Login con Google mediante Firebase Authentication: el frontend obtiene el ID token y la API lo verifica.
- `backend/config/`: settings y urls. `backend/clinica/`: modelos Propietario, Mascota y Cita. `backend/cuentas/`: autenticación con Firebase y `/api/yo/`. `backend/herramientas/verificar.py`: verificador del profesor.
- `colecciones/`: colección de Bruno. `evidencias/`: capturas de la entrega.
- Recurso principal: citas.

# Comandos (Windows, PowerShell)
- Backend, primera vez: `cd backend`, `python -m venv .venv`, `.\.venv\Scripts\Activate.ps1`, `pip install -r requirements.txt`, `copy .env.example .env` (llenar valores locales), `python manage.py migrate`.
- Backend, cada vez: `cd backend`, `.\.venv\Scripts\Activate.ps1`, `python manage.py runserver`.
- Frontend: `cd frontend`, `npm install` (primera vez), `npm run dev`.
- Verificador: `python backend\herramientas\verificar.py https://clinica-veterinaria-a4-api.onrender.com`.

# Convenciones
- Modelos, campos y mensajes en español, como en el enunciado.
- Errores de validación de la API en español y asociados a su campo.
- Serializadores con `fields` explícitos, nunca `"__all__"`.
- Lo más simple que cumpla el requisito. Sin librerías nuevas sin preguntar.
- Antes de cambiar archivos, proponer un plan y esperar aprobación.
- El agente no hace commit ni push. Lo hace el integrante, con mensaje en pasado ("Se agregó...") y sin atribuciones de IA.
- Una rama por tarea; todo entra a `main` por PR revisado por otro integrante.

# Diseño
- Tipografía: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, base 16px.
- Acento #0f766e. Grises: #0f172a texto, #64748b secundario, #e2e8f0 bordes, #f8fafc fondo. Error #b91c1c.
- Espaciado 4, 8, 16, 24, 32 px. Bordes redondeados de 8px.
- CSS plano en `frontend/src/index.css`, sin librerías de UI.
- Cada campo con su etiqueta, foco visible, botones deshabilitados mientras envían. Revisar en ancho de celular.
- Toda petición muestra estado de carga y de error; si tarda, avisar que el servidor está despertando.

# Seguridad
## Autenticación (Firebase)
- La API verifica el ID token con `google.oauth2.id_token.verify_firebase_token` (librería `google-auth`, sin credenciales de Google Cloud) en una clase de autenticación de DRF, antes de los permisos y de cualquier lógica. Esa función comprueba la firma (RS256, claves públicas de Google), la expiración y que la audiencia sea `FIREBASE_PROJECT_ID`; después la clase comprueba que el emisor sea `https://securetoken.google.com/<FIREBASE_PROJECT_ID>` y que `sub` (el uid) no esté vacío.
- Prohibido leer el payload sin verificar (base64, `jwt.decode` sin firma, `verify=False`).
- Solo se acepta `Authorization: Bearer <token>`. Escritura sin header: 401. Token mal formado, alterado o vencido: 401, nunca 403 ni 500. La clase define `authenticate_header` para que DRF responda 401.
- Solo se aceptan tokens de inicio con Google (`firebase.sign_in_provider == "google.com"`).
- La API no recibe contraseñas ni tiene login propio. El usuario de Django se crea con `get_or_create` a partir del `uid` del token ya verificado, con contraseña inutilizable.
- No se usa cuenta de servicio de Firebase: para verificar basta el project ID. No descargar ni pedir JSON de credenciales.
- El token nunca va en la URL ni en el cuerpo, y nunca se escribe en logs, consola, archivos ni en la colección de Bruno.
## Autorización
- Permiso global `IsAuthenticatedOrReadOnly`: leer es público; crear, editar, borrar y las acciones POST piden sesión.
- `creado_por` es de solo lectura en todos los serializadores y se asigna en `perform_create` con `request.user`. Lo que mande el cliente se ignora.
- Editar, borrar y `cancelar` usan un permiso de objeto (`obj.creado_por == request.user`); si no es el creador: 403. Las acciones de detalle usan `get_object()` para que el permiso se aplique.
- El frontend esconde botones por comodidad; la regla la cumple siempre la API.
- De `creado_por` solo se expone el id y el nombre. El correo solo lo ve el propio usuario en `/api/yo/`.
- Toda entrada se valida en el serializador: 400 con mensaje en español en su campo. `estado` y `creado_por` son de solo lectura.
## Secretos y configuración
- Lo que cambia entre local y producción va en variables de entorno: `.env` local (ignorado por git) y paneles de Render y Vercel. En el repo solo van los `.env.example`, con nombres y sin valores.
- Secretos: `SECRET_KEY`, `DATABASE_URL`, `DJANGO_SUPERUSER_PASSWORD`. No son secretos pero van en variables: `FIREBASE_PROJECT_ID`, `CORS_ALLOWED_ORIGINS`, `VITE_API_URL`, `VITE_FIREBASE_*` (la configuración web de Firebase es pública; la protegen los dominios autorizados y la verificación en la API).
- Nunca escribir una llave, token o contraseña en código, commits, issues, PR ni en el chat con el agente.
- En Render, si falta `SECRET_KEY` la app no arranca.
## Producción
- Render: `DEBUG=False`, `ALLOWED_HOSTS` limitado a localhost y al host de Render, `SESSION_COOKIE_SECURE` y `CSRF_COOKIE_SECURE` activos.
- CORS con `django-cors-headers`: `CORS_ALLOWED_ORIGINS` desde variable de entorno (dominio de Vercel; `http://localhost:5173` solo en local). Prohibido `CORS_ALLOW_ALL_ORIGINS`. La API no usa cookies (`CORS_ALLOW_CREDENTIALS = False`).
- Firebase: Google como único proveedor. Dominios autorizados: los que trae Firebase por defecto (localhost, firebaseapp.com y web.app del proyecto) más el dominio de producción de Vercel.
- El admin de Django sigue con usuario y contraseña de Django (sesión + CSRF). El superusuario sale de variables de entorno de Render.
## Frontend
- El token se obtiene con `getIdToken()` justo antes de cada petición. No se guarda a mano en localStorage, sessionStorage ni estado, ni se imprime en consola.
- La URL de la API sale de `VITE_API_URL`; nada en producción apunta a localhost.
## Antes de cada commit
- Leer el diff completo buscando: llaves o tokens, `.env`, `DEBUG=True`, `AllowAny`, CORS abierto, decodificación sin verificar y archivos que la tarea no debía tocar.
