import calendar
from datetime import date

from django.db.models import Prefetch
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Habit, HabitLog
from .serializers import HabitLogSerializer, HabitSerializer, RegisterSerializer


class RegisterView(APIView):
    """Create a new user account and return an auth token."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {"token": token.key, "username": user.username},
            status=status.HTTP_201_CREATED,
        )


class LoginView(ObtainAuthToken):
    """Exchange username/password for an auth token."""

    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.username})


class HabitViewSet(viewsets.ModelViewSet):
    """CRUD for a user's habits, plus per-day logging and analytics."""

    serializer_class = HabitSerializer

    def get_queryset(self):
        today = timezone.localdate()
        # Attach only today's log so the serializer can expose today_value cheaply.
        return Habit.objects.filter(user=self.request.user).prefetch_related(
            Prefetch(
                "logs",
                queryset=HabitLog.objects.filter(date=today),
                to_attr="today_logs",
            )
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def log(self, request, pk=None):
        """Set the logged value for a habit on a given date (defaults to today)."""
        habit = self.get_object()
        log_date = request.data.get("date") or timezone.localdate().isoformat()
        value = request.data.get("value", 0)
        try:
            value = max(0, int(value))
        except (TypeError, ValueError):
            return Response(
                {"detail": "value must be an integer"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        log, _ = HabitLog.objects.update_or_create(
            habit=habit, date=log_date, defaults={"value": value}
        )
        return Response(HabitLogSerializer(log).data)

    @action(detail=False, methods=["get"])
    def monthly(self, request):
        """Per-day logged values for every habit in a given month.

        Query params: ?year=2026&month=6 (defaults to the current month).
        Returns a daily series + a per-habit completion summary.
        """
        today = timezone.localdate()
        year = int(request.query_params.get("year", today.year))
        month = int(request.query_params.get("month", today.month))
        days_in_month = calendar.monthrange(year, month)[1]
        start = date(year, month, 1)
        end = date(year, month, days_in_month)

        habits = list(Habit.objects.filter(user=request.user))
        logs = HabitLog.objects.filter(
            habit__in=habits, date__gte=start, date__lte=end
        )
        # Index logs by (habit_id, day) for quick lookup.
        log_map = {(log.habit_id, log.date.day): log.value for log in logs}

        habit_summaries = []
        # Daily series: one row per day, value per habit keyed by habit id.
        daily = [{"day": d} for d in range(1, days_in_month + 1)]
        for habit in habits:
            completed_days = 0
            total_value = 0
            for d in range(1, days_in_month + 1):
                value = log_map.get((habit.id, d), 0)
                daily[d - 1][str(habit.id)] = value
                total_value += value
                if habit.daily_target and value >= habit.daily_target:
                    completed_days += 1
            habit_summaries.append(
                {
                    "id": habit.id,
                    "name": habit.name,
                    "color": habit.color,
                    "unit": habit.unit,
                    "daily_target": habit.daily_target,
                    "completed_days": completed_days,
                    "total_value": total_value,
                    "completion_rate": round(completed_days / days_in_month * 100, 1),
                }
            )

        return Response(
            {
                "year": year,
                "month": month,
                "days_in_month": days_in_month,
                "habits": habit_summaries,
                "daily": daily,
            }
        )

    @action(detail=False, methods=["get"])
    def yearly(self, request):
        """Per-month completion totals across the whole year.

        Query param: ?year=2026 (defaults to the current year).
        """
        today = timezone.localdate()
        year = int(request.query_params.get("year", today.year))

        habits = list(Habit.objects.filter(user=request.user))
        target_map = {h.id: h.daily_target for h in habits}

        logs = HabitLog.objects.filter(habit__in=habits, date__year=year)

        # Count, per month, how many logs met the habit's daily target.
        completed_by_month = {m: 0 for m in range(1, 13)}
        logged_by_month = {m: 0 for m in range(1, 13)}
        for log in logs:
            m = log.date.month
            logged_by_month[m] += 1
            target = target_map.get(log.habit_id, 0)
            if target and log.value >= target:
                completed_by_month[m] += 1

        months = []
        for m in range(1, 13):
            days_in_month = calendar.monthrange(year, m)[1]
            possible = days_in_month * len(habits) if habits else 0
            months.append(
                {
                    "month": m,
                    "label": calendar.month_abbr[m],
                    "completed": completed_by_month[m],
                    "logged": logged_by_month[m],
                    "possible": possible,
                    "completion_rate": (
                        round(completed_by_month[m] / possible * 100, 1)
                        if possible
                        else 0
                    ),
                }
            )

        return Response({"year": year, "habit_count": len(habits), "months": months})
