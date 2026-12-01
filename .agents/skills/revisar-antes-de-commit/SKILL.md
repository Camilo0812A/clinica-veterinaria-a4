---
name: revisar-antes-de-commit
description: "Revisión del diff antes de hacer commit en este proyecto. Úsala cuando vayan a hacer commit o pidan revisar cambios."
---

# Revisar antes de commit

1. Ejecutar `git add -A` y leer `git diff --staged` completo.
2. Verificar que no haya llaves, tokens, contraseñas, `.env` ni JSON de credenciales.
3. Verificar que no aparezca `DEBUG=True` fijo, `AllowAny`, `CORS_ALLOW_ALL_ORIGINS`, decodificación de tokens sin verificar ni `creado_por` tomado del cuerpo.
4. Verificar que solo cambien archivos de la tarea.
5. El mensaje de commit va en pasado ("Se agregó...") y sin atribuciones de IA.
