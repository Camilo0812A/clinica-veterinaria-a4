from django.conf import settings
from django.db import models


class Propietario(models.Model):
    nombre = models.CharField(max_length=100)
    documento = models.CharField(max_length=20, unique=True)
    telefono = models.CharField(max_length=20)
    correo = models.EmailField(blank=True)
    creado_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)

    def __str__(self):
        return self.nombre


class Mascota(models.Model):
    class Especie(models.TextChoices):
        PERRO = "perro", "Perro"
        GATO = "gato", "Gato"
        AVE = "ave", "Ave"
        OTRO = "otro", "Otro"

    nombre = models.CharField(max_length=100)
    especie = models.CharField(max_length=5, choices=Especie.choices)
    raza = models.CharField(max_length=100, blank=True)
    fecha_nacimiento = models.DateField()
    propietario = models.ForeignKey(
        Propietario, on_delete=models.CASCADE, related_name="mascotas"
    )
    creado_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)

    def __str__(self):
        return self.nombre


class Cita(models.Model):
    class Estado(models.TextChoices):
        PROGRAMADA = "programada", "Programada"
        ATENDIDA = "atendida", "Atendida"
        CANCELADA = "cancelada", "Cancelada"

    mascota = models.ForeignKey(Mascota, on_delete=models.CASCADE, related_name="citas")
    fecha_hora = models.DateTimeField()
    motivo = models.CharField(max_length=200)
    estado = models.CharField(
        max_length=10, choices=Estado.choices, default=Estado.PROGRAMADA
    )
    costo = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    creado_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)

    class Meta:
        ordering = ["fecha_hora"]

    def __str__(self):
        return f"{self.mascota} - {self.motivo}"
