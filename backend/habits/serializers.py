from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Habit, HabitLog

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )


class HabitLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitLog
        fields = ["id", "habit", "date", "value"]
        read_only_fields = ["id"]


class HabitSerializer(serializers.ModelSerializer):
    # Today's logged value + a convenience completion flag for the dashboard.
    today_value = serializers.SerializerMethodField()

    class Meta:
        model = Habit
        fields = [
            "id",
            "name",
            "description",
            "daily_target",
            "unit",
            "color",
            "archived",
            "created_at",
            "today_value",
        ]
        read_only_fields = ["id", "created_at"]

    def get_today_value(self, obj):
        # `today_logs` is prefetched in the viewset for the current date.
        logs = getattr(obj, "today_logs", None)
        if logs:
            return logs[0].value
        return 0
