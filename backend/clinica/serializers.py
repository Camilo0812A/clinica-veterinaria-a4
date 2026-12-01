from django.utils import timezone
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

    def validate_fecha_nacimiento(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("La fecha de nacimiento no puede ser futura.")
        return value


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

    def validate_costo(self, value):
        if value < 0:
            raise serializers.ValidationError("El costo no puede ser negativo.")
        return value

    def validate_fecha_hora(self, value):
        if self.instance is None and value <= timezone.now():
            raise serializers.ValidationError("La fecha y hora de la cita debe ser futura.")
        return value

    def validate(self, attrs):
        mascota = attrs.get("mascota")
        fecha_hora = attrs.get("fecha_hora")
        if self.instance is not None:
            mascota = attrs.get("mascota", self.instance.mascota)
            fecha_hora = attrs.get("fecha_hora", self.instance.fecha_hora)

        citas = Cita.objects.filter(
            mascota=mascota, fecha_hora=fecha_hora, estado=Cita.Estado.PROGRAMADA
        )
        if self.instance is not None:
            citas = citas.exclude(pk=self.instance.pk)
        if citas.exists():
            raise serializers.ValidationError(
                {"fecha_hora": "Esta mascota ya tiene una cita programada a esa hora."}
            )
        return attrs
