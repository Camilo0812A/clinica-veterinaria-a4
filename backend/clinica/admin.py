from django.contrib import admin

from .models import Cita, Mascota, Propietario


class CreadoPorAdminMixin:
    exclude = ("creado_por",)

    def save_model(self, request, obj, form, change):
        if not change:
            obj.creado_por = request.user
        super().save_model(request, obj, form, change)


@admin.register(Propietario)
class PropietarioAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = ("nombre", "documento", "telefono", "correo")
    search_fields = ("nombre", "documento")


@admin.register(Mascota)
class MascotaAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = ("nombre", "especie", "raza", "propietario")
    search_fields = ("nombre", "propietario__nombre")


@admin.register(Cita)
class CitaAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = ("mascota", "fecha_hora", "motivo", "estado", "costo")
    search_fields = ("mascota__nombre", "motivo")
