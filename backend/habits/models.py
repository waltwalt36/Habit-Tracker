from django.conf import settings
from django.db import models


class Habit(models.Model):
    """A habit a user wants to track, with a numeric daily target."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="habits",
    )
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    # The amount the user aims to reach each day, e.g. 8 (glasses), 30 (minutes).
    daily_target = models.PositiveIntegerField(default=1)
    # Label for the target, e.g. "glasses", "minutes", "pages".
    unit = models.CharField(max_length=40, blank=True)
    # Hex color used for charts/progress bars in the UI.
    color = models.CharField(max_length=7, default="#6366f1")
    archived = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.user})"


class HabitLog(models.Model):
    """A single day's logged value toward a habit's target."""

    habit = models.ForeignKey(
        Habit,
        on_delete=models.CASCADE,
        related_name="logs",
    )
    date = models.DateField()
    value = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-date"]
        # One log entry per habit per day.
        constraints = [
            models.UniqueConstraint(
                fields=["habit", "date"], name="unique_habit_log_per_day"
            )
        ]

    def __str__(self):
        return f"{self.habit.name} {self.date}: {self.value}"
