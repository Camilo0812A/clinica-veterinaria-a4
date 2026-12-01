from rest_framework import serializers

from .models import Cita, Mascota, Propietario


class PropietarioSerializer(serializers.ModelSerializer):
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Propietario
        fields = ("id", "nombre", "documento", "telefono", "correo", "creado_por", "creado_por_nombre")
        read_only_fields = ("creado_por",)


class MascotaSerializer(serializers.ModelSerializer):
    propietario_nombre = serializers.CharField(source="propietario.nombre", read_only=True)
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Mascota
        fields = (
            "id",
            "nombre",
            "especie",
            "raza",
            "fecha_nacimiento",
            "propietario",
            "propietario_nombre",
            "creado_por",
            "creado_por_nombre",
        )
        read_only_fields = ("creado_por",)


class CitaSerializer(serializers.ModelSerializer):
    mascota_nombre = serializers.CharField(source="mascota.nombre", read_only=True)
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Cita
        fields = (
            "id",
            "mascota",
            "mascota_nombre",
            "fecha_hora",
            "motivo",
            "estado",
            "costo",
            "creado_por",
            "creado_por_nombre",
        )
        read_only_fields = ("estado", "creado_por")
