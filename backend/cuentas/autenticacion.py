from django.conf import settings
from django.contrib.auth import get_user_model
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed


class FirebaseAuthentication(BaseAuthentication):
    """Autentica con 'Authorization: Bearer <ID token de Firebase>'."""

    def authenticate(self, request):
        cabecera = get_authorization_header(request).split()
        if not cabecera:
            return None  # visitante: leer es público, escribir lo frena el permiso

        if len(cabecera) != 2 or cabecera[0].lower() != b"bearer":
            raise AuthenticationFailed("El encabezado debe ser 'Authorization: Bearer <token>'.")
        try:
            token = cabecera[1].decode("ascii")
        except UnicodeDecodeError:
            raise AuthenticationFailed("Token inválido.") from None

        proyecto = settings.FIREBASE_PROJECT_ID
        if not proyecto:
            # Nunca se verifica sin audiencia.
            raise AuthenticationFailed("Token inválido o vencido.")

        try:
            # Comprueba firma RS256 (claves públicas de Google), expiración y audiencia.
            # No usa credenciales de Google Cloud.
            datos = id_token.verify_firebase_token(
                token,
                google_requests.Request(),
                audience=proyecto,
                clock_skew_in_seconds=10,
            )
        except Exception:
            # Mal formado, alterado, vencido, de otro proyecto o sin certificados.
            # Nunca se incluye el token en el mensaje.
            raise AuthenticationFailed("Token inválido o vencido.") from None

        if datos.get("iss") != "https://securetoken.google.com/" + proyecto:
            raise AuthenticationFailed("Token inválido o vencido.")
        uid = datos.get("sub")
        if not uid:
            raise AuthenticationFailed("Token inválido o vencido.")

        if (datos.get("firebase") or {}).get("sign_in_provider") != "google.com":
            raise AuthenticationFailed("Solo se permite iniciar sesión con Google.")

        # Todo lo que se usa sale del token ya verificado.
        usuario, creado = get_user_model().objects.get_or_create(
            username=uid,
            defaults={
                "email": datos.get("email", ""),
                "first_name": (datos.get("name") or "")[:150],
            },
        )
        if creado:
            usuario.set_unusable_password()
            usuario.save()
        return usuario, datos

    def authenticate_header(self, request):
        # Hace que DRF responda 401 (y no 403) cuando falta o falla la autenticación.
        return 'Bearer realm="api"'
