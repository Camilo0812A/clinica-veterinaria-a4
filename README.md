<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f766e,100:0891b2&height=220&section=header&text=Cl%C3%ADnica%20Veterinaria%20A4&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=38" alt="Clínica Veterinaria A4" />

<img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=600&size=22&duration=3000&pause=1000&color=0F766E&center=true&vCenter=true&width=520&height=40&lines=Agenda+citas+para+tus+mascotas+%F0%9F%90%BE;Inicio+de+sesi%C3%B3n+con+Google;Django+REST+Framework+%2B+React" alt="Agenda citas para tus mascotas · Inicio de sesión con Google · Django REST Framework + React" />

<br />

![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-A30000?style=for-the-badge&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

[![API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://clinica-veterinaria-a4-api.onrender.com/api/)
![Web](https://img.shields.io/website?url=https%3A%2F%2Fclinica-veterinaria-a4.vercel.app&label=Web&up_message=en%20l%C3%ADnea&down_message=ca%C3%ADda&style=for-the-badge)
![Último commit](https://img.shields.io/github/last-commit/Camilo0812A/clinica-veterinaria-a4?style=for-the-badge&label=%C3%9Altimo%20commit)
![Colaboradores](https://img.shields.io/github/contributors/Camilo0812A/clinica-veterinaria-a4?style=for-the-badge&label=Colaboradores)

<br />

<a href="https://clinica-veterinaria-a4.vercel.app"><img src="https://img.shields.io/badge/Abrir_la_app-0f766e?style=for-the-badge&logo=vercel&logoColor=white" alt="Abrir la app" height="48" /></a>
&nbsp;&nbsp;
<a href="https://clinica-veterinaria-a4-api.onrender.com/api/docs/"><img src="https://img.shields.io/badge/Documentaci%C3%B3n_de_la_API-0891b2?style=for-the-badge&logo=swagger&logoColor=white" alt="Documentación de la API" height="48" /></a>

<br /><br />

<img src="docs/demo.gif" alt="Demo de la aplicación" width="900" />

</div>

## 📊 El proyecto en números

| Medida | Cantidad |
| --- | ---: |
| Líneas de Python del backend (sin migraciones ni el verificador) | 502 |
| Líneas de JS y JSX del frontend | 1023 |
| Líneas de CSS del frontend | 1522 |
| Peticiones de Bruno | 22 |
| Commits | 34 |
| Pull requests fusionados | 16 |

Conteo al 2 de diciembre de 2026, sin líneas vacías.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    N["Navegador"] --> F["Frontend React<br/>(Vercel)"]
    F -->|"Inicio de sesión"| FA["Firebase Auth<br/>(Google)"]
    FA -->|"ID token"| F
    F -->|"HTTPS + Bearer token"| API["API DRF<br/>(Render)"]
    API --> DB[("PostgreSQL<br/>(Render)")]
    API -->|"Verifica la firma del token"| G["Claves públicas de Google"]
```

## 🔐 Cómo funciona el inicio de sesión

La API no recibe contraseñas. Solo verifica el ID token que emite Firebase.

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant F as Frontend React
    participant G as Firebase Auth
    participant A as FirebaseAuthentication
    participant K as Claves públicas de Google
    participant P as Permisos DRF
    participant V as Vista y base de datos

    U->>F: Pulsa el botón de Google
    F->>G: Popup de inicio de sesión con Google
    G-->>F: Sesión de Firebase
    Note over F,G: Antes de cada petición se llama a getIdToken()
    F->>G: getIdToken()
    G-->>F: ID token vigente
    F->>A: Petición con Authorization: Bearer TOKEN
    A->>K: Pide los certificados para la firma RS256
    K-->>A: Certificados públicos
    A->>A: google-auth verifica firma, expiración y audiencia
    A->>A: Comprueba emisor, uid (sub) y proveedor google.com
    alt Falta el token, está mal formado, alterado o vencido
        A-->>F: 401 Token inválido o vencido
    else Token válido
        A->>A: Busca o crea el usuario por uid (get_or_create)
        A->>P: IsAuthenticatedOrReadOnly y EsCreadorOSoloLectura
        alt Editar, borrar o cancelar un registro de otro usuario
            P-->>F: 403 Solo quien creó este registro puede modificarlo
        else Permitido
            P->>V: Ejecuta la acción (al crear, creado_por es request.user)
            V-->>F: 200 / 201 / 204
        end
    end
```

## 🗂️ Modelo de datos

```mermaid
erDiagram
    USER ||--o{ PROPIETARIO : "creado_por"
    USER ||--o{ MASCOTA : "creado_por"
    USER ||--o{ CITA : "creado_por"
    PROPIETARIO ||--o{ MASCOTA : "tiene"
    MASCOTA ||--o{ CITA : "tiene"

    USER {
        int id PK
        string username "uid de Firebase"
        string first_name "nombre"
        string email
    }
    PROPIETARIO {
        int id PK
        string nombre
        string documento UK
        string telefono
        string correo
        int creado_por FK
    }
    MASCOTA {
        int id PK
        string nombre
        string especie "perro, gato, ave u otro"
        string raza
        date fecha_nacimiento
        int propietario FK
        int creado_por FK
    }
    CITA {
        int id PK
        int mascota FK
        datetime fecha_hora
        string motivo
        string estado "programada, atendida o cancelada"
        decimal costo
        int creado_por FK
    }
```

## 🛡️ Quién puede hacer qué

| Quién | Ver | Crear | Editar | Borrar |
| --- | :---: | :---: | :---: | :---: |
| Visitante sin sesión | ✅ 200 | 🔒 401 | 🔒 401 | 🔒 401 |
| Usuario con sesión, registro de otro | ✅ 200 | ✅ 201 | ⛔ 403 | ⛔ 403 |
| Usuario con sesión, registro que creó | ✅ 200 | ✅ 201 | ✅ 200 | ✅ 204 |

Cancelar una cita sigue la misma regla que editar. La API aplica estas reglas siempre. El frontend solo esconde botones por comodidad.

## 🔗 Endpoints

| Método | Ruta | Qué hace | Sesión |
| --- | --- | --- | :---: |
| GET | `/api/` | Raíz de la API | No |
| GET | `/api/propietarios/` | Lista propietarios (busca por `search`) | No |
| POST | `/api/propietarios/` | Crea un propietario | Sí |
| GET | `/api/propietarios/{id}/` | Detalle de un propietario | No |
| PUT / PATCH | `/api/propietarios/{id}/` | Edita un propietario | Sí, creador |
| DELETE | `/api/propietarios/{id}/` | Borra un propietario | Sí, creador |
| GET | `/api/mascotas/` | Lista mascotas (`especie`, `search`) | No |
| POST | `/api/mascotas/` | Crea una mascota | Sí |
| GET | `/api/mascotas/{id}/` | Detalle de una mascota | No |
| PUT / PATCH | `/api/mascotas/{id}/` | Edita una mascota | Sí, creador |
| DELETE | `/api/mascotas/{id}/` | Borra una mascota | Sí, creador |
| GET | `/api/mascotas/{id}/historial/` | Citas de la mascota, de la más antigua a la más reciente | No |
| GET | `/api/citas/` | Lista citas (`estado`, `mascota`, `fecha_hora__date__gte`, `fecha_hora__date__lte`, `search`, `ordering`) | No |
| POST | `/api/citas/` | Crea una cita | Sí |
| GET | `/api/citas/{id}/` | Detalle de una cita | No |
| PUT / PATCH | `/api/citas/{id}/` | Edita una cita | Sí, creador |
| DELETE | `/api/citas/{id}/` | Borra una cita | Sí, creador |
| POST | `/api/citas/{id}/cancelar/` | Cancela una cita programada | Sí, creador |
| GET | `/api/yo/` | Datos del usuario con sesión (id, nombre y correo) | Sí |
| GET | `/api/schema/` | Esquema OpenAPI | No |
| GET | `/api/docs/` | Documentación Swagger | No |

<details>
<summary><b>💻 Cómo levantarlo en local</b></summary>

<br />

Windows, PowerShell.

Backend, primera vez:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
```

Abre `backend/.env` y llena los valores locales. Para desarrollo, incluye al menos:

```
DEBUG=True
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Pon también `SECRET_KEY` y `FIREBASE_PROJECT_ID`. Si dejas `DATABASE_URL` vacía, usa SQLite.

Backend, cada vez:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver
```

Frontend, primera vez:

```powershell
cd frontend
copy .env.example .env
npm install
```

Abre `frontend/.env` y llena `VITE_API_URL` con la dirección del backend local y las variables `VITE_FIREBASE_*` con la configuración web de tu proyecto de Firebase.

Frontend, cada vez:

```powershell
cd frontend
npm run dev
```

La página queda en `http://localhost:5173`.

</details>

<details>
<summary><b>📬 Probar con Bruno</b></summary>

<br />

1. En Bruno, elige **Open Collection** y abre la carpeta `colecciones/clinica-a4`.
2. Selecciona el entorno **produccion**.
3. Inicia sesión con Google en la [página](https://clinica-veterinaria-a4.vercel.app) y copia el ID token desde la pestaña Red del navegador (encabezado `Authorization`, sin la palabra `Bearer`).
4. Pégalo en la pestaña **Secrets** del entorno, en la variable `token`.
5. Para la petición **Otro usuario (403)**, repite con una segunda cuenta de Google y usa la variable `token_otro`.

El token dura una hora. Nunca lo pegues en los archivos `.bru`, en commits ni en chats. Hay más detalles en [colecciones/README.md](colecciones/README.md).

</details>

<details>
<summary><b>📁 Estructura del repositorio</b></summary>

<br />

```
backend/
  config/        Ajustes y rutas principales
  clinica/       Modelos, serializadores, vistas, filtros y permisos
  cuentas/       Autenticación con Firebase y /api/yo/
  herramientas/  verificar.py: verificador del profesor
frontend/
  src/           Páginas, componentes, contexto de sesión y estilos
colecciones/     Colección de Bruno (clinica-a4)
evidencias/      Capturas de la entrega
docs/            Demo en GIF y fotos del equipo
render.yaml      Blueprint de Render (base de datos y API)
```

</details>

## 👥 Equipo

<div align="center">

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Camilo0812A"><img src="https://github.com/Camilo0812A.png?size=220" width="110" alt="David Camilo Colmenares Hernández" /></a><br />
      <b>David Camilo Colmenares Hernández</b><br />
      <a href="https://github.com/Camilo0812A">Camilo0812A</a>
    </td>
    <td align="center">
      <a href="https://github.com/juanvalbuena7"><img src="docs/equipo/juan.jpg" width="110" alt="Juan David Valbuena Correa" /></a><br />
      <b>Juan David Valbuena Correa</b><br />
      <a href="https://github.com/juanvalbuena7">juanvalbuena7</a>
    </td>
    <td align="center">
      <a href="https://github.com/yendermelg"><img src="docs/equipo/yender.jpg" width="110" alt="Yender Melgarejo" /></a><br />
      <b>Yender Melgarejo</b><br />
      <a href="https://github.com/yendermelg">yendermelg</a>
    </td>
  </tr>
</table>

Programación Web · UFPS · Profesor Daniel Esteban

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f766e,100:0891b2&height=120&section=footer" alt="" />

</div>
