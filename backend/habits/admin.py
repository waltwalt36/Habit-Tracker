from django.contrib import admin

from .models import Habit, HabitLog


@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "daily_target", "unit", "archived", "created_at")
    list_filter = ("archived", "user")
    search_fields = ("name",)


@admin.register(HabitLog)
class HabitLogAdmin(admin.ModelAdmin):
    list_display = ("habit", "date", "value")
    list_filter = ("date",)
