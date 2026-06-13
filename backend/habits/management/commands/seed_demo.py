import random
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from habits.models import Habit, HabitLog

User = get_user_model()

DEMO_HABITS = [
    {"name": "Drink water", "unit": "glasses", "daily_target": 8, "color": "#3b82f6"},
    {"name": "Exercise", "unit": "minutes", "daily_target": 30, "color": "#ef4444"},
    {"name": "Read", "unit": "pages", "daily_target": 20, "color": "#10b981"},
    {"name": "Meditate", "unit": "minutes", "daily_target": 10, "color": "#a855f7"},
]


class Command(BaseCommand):
    help = "Create a demo user with sample habits and ~6 months of logged data."

    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(
            username="demo", defaults={"email": "demo@example.com"}
        )
        if created:
            user.set_password("demo12345")
            user.save()
            self.stdout.write(self.style.SUCCESS("Created user 'demo' / 'demo12345'"))
        else:
            self.stdout.write("User 'demo' already exists — refreshing data.")

        user.habits.all().delete()

        today = timezone.localdate()
        start = today - timedelta(days=180)

        for spec in DEMO_HABITS:
            habit = Habit.objects.create(user=user, **spec)
            logs = []
            day = start
            while day <= today:
                # ~75% chance of logging, with a realistic spread around the target.
                if random.random() < 0.75:
                    value = max(
                        0,
                        int(random.gauss(habit.daily_target, habit.daily_target * 0.35)),
                    )
                    logs.append(HabitLog(habit=habit, date=day, value=value))
                day += timedelta(days=1)
            HabitLog.objects.bulk_create(logs)
            self.stdout.write(f"  {habit.name}: {len(logs)} logs")

        self.stdout.write(self.style.SUCCESS("Demo data seeded."))
