from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


class YoView(APIView):
    """Datos del usuario autenticado. El correo solo lo ve el propio usuario."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        usuario = request.user
        return Response(
            {"id": usuario.id, "nombre": usuario.first_name, "correo": usuario.email}
        )
