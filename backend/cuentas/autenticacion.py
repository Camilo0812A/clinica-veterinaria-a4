import firebase_admin
from django.conf import settings
from django.contrib.auth import get_user_model
from firebase_admin import auth
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed


def _inicializar_firebase():
    """Inicializa firebase_admin una sola vez, sin credenciales: para verificar
    ID tokens basta el project ID (las claves públicas de Google se descargan solas)."""
    try:
        return firebase_admin.get_app()
    except ValueError:
        return firebase_admin.initialize_app(
            options={"projectId": settings.FIREBASE_PROJECT_ID}
        )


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

        _inicializar_firebase()
        try:
            datos = auth.verify_id_token(token, clock_skew_seconds=10)
        except Exception:
            # Mal formado, alterado, vencido, de otro proyecto o sin certificados.
            # Nunca se incluye el token en el mensaje.
            raise AuthenticationFailed("Token inválido o vencido.") from None

        if datos.get("firebase", {}).get("sign_in_provider") != "google.com":
            raise AuthenticationFailed("Solo se permite iniciar sesión con Google.")

        # Todo lo que se usa sale del token ya verificado.
        usuario, creado = get_user_model().objects.get_or_create(
            username=datos["uid"],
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
