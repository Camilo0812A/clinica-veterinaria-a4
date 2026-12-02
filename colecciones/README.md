# Colecciones

Guarda aquí la colección de peticiones que usaste para navegar tu API.

- **Bruno**: crea la colección dentro de esta carpeta, por ejemplo en `colecciones/bruno/`. Bruno guarda cada petición como un archivo `.bru`; súbelos tal cual.
- **Postman**: exporta la colección (*Export > Collection v2.1*) y guárdala como `colecciones/postman.json`.
- **Insomnia**: exporta la colección y guárdala como `colecciones/insomnia.json` o `.yaml`.

Usa una variable para la URL base, por ejemplo `{{base}}` con el valor `https://tu-api.onrender.com`, así la misma colección sirve contra tu Codespace y contra Render.

- El token va como variable secreta del entorno de Bruno y nunca se guarda en los `.bru`.

## Cómo usar la colección

1. En Bruno, selecciona **Open Collection** y abre la carpeta `colecciones/clinica-a4`.
2. Selecciona el entorno **produccion**.
3. Abre [Clínica veterinaria A4](https://clinica-veterinaria-a4.vercel.app), inicia sesión con Google y abre **F12 > Red (Network)**. Abre una petición a la API y, en los encabezados de solicitud, copia el valor de `Authorization` sin la palabra `Bearer`.
4. Pega ese valor en la variable secreta `token` del entorno en Bruno. Bruno guarda el valor fuera de la colección. El token dura una hora. Nunca pegues un token en archivos, commits ni chats.
5. Para probar **Otro usuario (403)**, repite el paso 3 con una segunda cuenta de Google y guarda su token en la variable secreta `token_otro`. Usa en `cita_id` el ID devuelto por el POST con la primera cuenta.

Los tres IDs empiezan en `1`. Sustitúyelos por los que devuelva la API al crear tus datos de prueba. Si ya existe el documento de ejemplo, usa otro. Para obtener un `201`, elige una fecha futura y un horario libre para esa mascota. **Citas / Crear cita** y **Evidencias / POST con token (201)** usan el mismo ejemplo, así que cambia el horario si ya creaste esa cita con la otra petición. Ejecuta **Borrar cita** al final con el ID de tu cita de prueba.
