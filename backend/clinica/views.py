from rest_framework.viewsets import ModelViewSet

from .filters import CitaFilter
from .models import Cita, Mascota, Propietario
from .serializers import CitaSerializer, MascotaSerializer, PropietarioSerializer


class PropietarioViewSet(ModelViewSet):
    queryset = Propietario.objects.order_by("id")
    serializer_class = PropietarioSerializer
    search_fields = ["nombre", "documento"]


class MascotaViewSet(ModelViewSet):
    queryset = Mascota.objects.select_related("propietario", "creado_por").order_by("id")
    serializer_class = MascotaSerializer
    filterset_fields = ["especie"]
    search_fields = ["nombre", "raza"]


class CitaViewSet(ModelViewSet):
    queryset = Cita.objects.select_related("mascota", "creado_por")
    serializer_class = CitaSerializer
    filterset_class = CitaFilter
    search_fields = ["motivo", "mascota__nombre"]
    ordering_fields = ["fecha_hora", "costo"]
    ordering = ["fecha_hora"]
