# Clínica veterinaria A4

API y página web de una clínica veterinaria (grupo A4, Programación Web, UFPS).

## Estructura

```
backend/       API en Django + DRF (despliegue en Render)
frontend/      Página en React + Vite (despliegue en Vercel)
colecciones/   Colección de Bruno
evidencias/    Capturas de la entrega
AGENTS.md      Instrucciones para agentes de IA
render.yaml    Blueprint de Render (base de datos y API)
```

## Cómo levantarlo (Windows, PowerShell)

Backend, primera vez:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # llenar valores locales
python manage.py migrate
```

Backend, cada vez:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver
```

Frontend:

```powershell
cd frontend
npm install   # primera vez
npm run dev
```

## URL públicas

- API: (pendiente)
- Frontend: (pendiente)
