from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .filters import CitaFilter
from .models import Cita, Mascota, Propietario
from .permisos import EsCreadorOSoloLectura
from .serializers import CitaSerializer, MascotaSerializer, PropietarioSerializer


class AsignarCreadorMixin:
    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)


class PropietarioViewSet(AsignarCreadorMixin, ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly, EsCreadorOSoloLectura]
    queryset = Propietario.objects.order_by("id")
    serializer_class = PropietarioSerializer
    search_fields = ["nombre", "documento"]


class MascotaViewSet(AsignarCreadorMixin, ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly, EsCreadorOSoloLectura]
    queryset = Mascota.objects.select_related("propietario", "creado_por").order_by("id")
    serializer_class = MascotaSerializer
    filterset_fields = ["especie"]
    search_fields = ["nombre", "raza"]

    @extend_schema(responses=CitaSerializer(many=True), filters=False)
    @action(detail=True, methods=["get"], pagination_class=None)
    def historial(self, request, pk=None):
        mascota = self.get_object()
        citas = mascota.citas.select_related("mascota", "creado_por").order_by("fecha_hora")
        serializer = CitaSerializer(citas, many=True, context={"request": request})
        return Response(serializer.data)


class CitaViewSet(AsignarCreadorMixin, ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly, EsCreadorOSoloLectura]
    queryset = Cita.objects.select_related("mascota", "creado_por")
    serializer_class = CitaSerializer
    filterset_class = CitaFilter
    search_fields = ["motivo", "mascota__nombre"]
    ordering_fields = ["fecha_hora", "costo"]
    ordering = ["fecha_hora"]

    @extend_schema(request=None, responses=CitaSerializer)
    @action(detail=True, methods=["post"])
    def cancelar(self, request, pk=None):
        cita = self.get_object()
        if cita.estado != Cita.Estado.PROGRAMADA:
            return Response(
                {
                    "estado": "Solo se pueden cancelar citas programadas; "
                    f"esta cita ya está {cita.estado}."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        cita.estado = Cita.Estado.CANCELADA
        cita.save(update_fields=["estado"])
        serializer = CitaSerializer(cita, context={"request": request})
        return Response(serializer.data)
