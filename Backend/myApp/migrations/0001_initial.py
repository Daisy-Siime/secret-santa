from django.db import migrations, models
import django.db.models.deletion
import myApp.models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Game",
            fields=[
                ("id", models.CharField(default=myApp.models.new_game_id, editable=False, max_length=40, primary_key=True, serialize=False)),
                ("game_name", models.CharField(max_length=120)),
                ("admin_code", models.CharField(max_length=128)),
                ("status", models.CharField(choices=[("open", "Open"), ("locked", "Locked")], default="open", max_length=10)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
        migrations.CreateModel(
            name="Participant",
            fields=[
                ("id", models.CharField(default=myApp.models.new_participant_id, editable=False, max_length=40, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=120)),
                ("access_code", models.CharField(default=myApp.models.make_code, max_length=6)),
                ("game", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="participants", to="myApp.game")),
            ],
        ),
        migrations.CreateModel(
            name="WishlistItem",
            fields=[
                ("id", models.CharField(default=myApp.models.new_wishlist_id, editable=False, max_length=40, primary_key=True, serialize=False)),
                ("item_name", models.CharField(max_length=160)),
                ("description", models.TextField(blank=True)),
                ("image", models.URLField(blank=True, max_length=1000)),
                ("product_url", models.URLField(blank=True, max_length=1000)),
                ("participant", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="wishlist", to="myApp.participant")),
            ],
        ),
        migrations.CreateModel(
            name="Assignment",
            fields=[
                ("id", models.CharField(default=myApp.models.new_assignment_id, editable=False, max_length=40, primary_key=True, serialize=False)),
                ("game", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="assignments", to="myApp.game")),
                ("giver", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="assignment", to="myApp.participant")),
                ("recipient", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="received_assignments", to="myApp.participant")),
            ],
        ),
    ]
