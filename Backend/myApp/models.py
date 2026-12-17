import secrets
import uuid
from django.db import models


def new_game_id():
    return f"game_{uuid.uuid4().hex[:16]}"


def new_participant_id():
    return f"p_{uuid.uuid4().hex[:16]}"


def new_wishlist_id():
    return f"w_{uuid.uuid4().hex[:16]}"


def new_assignment_id():
    return f"a_{uuid.uuid4().hex[:16]}"


def make_code(length=6):
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return "".join(secrets.choice(alphabet) for _ in range(length))


class Game(models.Model):
    id = models.CharField(primary_key=True, max_length=40, default=new_game_id, editable=False)
    game_name = models.CharField(max_length=120)
    admin_code = models.CharField(max_length=128)
    status = models.CharField(max_length=10, choices=(("open", "Open"), ("locked", "Locked")), default="open")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.game_name


class Participant(models.Model):
    id = models.CharField(primary_key=True, max_length=40, default=new_participant_id, editable=False)
    game = models.ForeignKey(Game, related_name="participants", on_delete=models.CASCADE)
    name = models.CharField(max_length=120)
    access_code = models.CharField(max_length=6, default=make_code)


class WishlistItem(models.Model):
    id = models.CharField(primary_key=True, max_length=40, default=new_wishlist_id, editable=False)
    participant = models.ForeignKey(Participant, related_name="wishlist", on_delete=models.CASCADE)
    item_name = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    image = models.URLField(blank=True, max_length=1000)
    product_url = models.URLField(blank=True, max_length=1000)


class Assignment(models.Model):
    id = models.CharField(primary_key=True, max_length=40, default=new_assignment_id, editable=False)
    game = models.ForeignKey(Game, related_name="assignments", on_delete=models.CASCADE)
    giver = models.OneToOneField(Participant, related_name="assignment", on_delete=models.CASCADE)
    recipient = models.ForeignKey(Participant, related_name="received_assignments", on_delete=models.CASCADE)
