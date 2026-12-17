import random
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.contrib.auth.hashers import check_password, make_password
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Assignment, Game, Participant, WishlistItem, make_code
from .serializers import GameSerializer, ParticipantSerializer, PublicParticipantSerializer, WishlistSerializer


def admin_ok(game, request):
    submitted = str(request.data.get("admin_code", request.headers.get("X-Admin-Code", ""))).strip().upper()
    return check_password(submitted, game.admin_code)


@api_view(["GET", "POST"])
@permission_classes([AllowAny])
def games(request):
    if request.method == "GET":
        return Response({"games": GameSerializer(Game.objects.order_by("-created_at"), many=True).data})
    name, code = str(request.data.get("game_name", "")).strip(), str(request.data.get("admin_code", "")).strip().upper()
    if len(name) < 3 or len(code) < 4:
        return Response({"error": "Game name must be 3+ characters and admin code 4+ characters."}, status=400)
    game = Game.objects.create(game_name=name, admin_code=make_password(code))
    return Response({"game": GameSerializer(game).data}, status=201)


@api_view(["GET", "POST", "PATCH", "DELETE"])
@permission_classes([AllowAny])
def game_detail(request, game_id):
    game = get_object_or_404(Game, pk=game_id)
    if request.method == "GET":
        if not admin_ok(game, request):
            return Response({"error": "Valid admin code required."}, status=403)
        return Response({"game": GameSerializer(game).data,
            "participants": ParticipantSerializer(game.participants.all(), many=True).data,
            "wishlist": WishlistSerializer(WishlistItem.objects.filter(participant__game=game), many=True).data,
            # Organizers can see that a draw exists, but not who drew whom.
            "assignments": [{"id": a.id, "game_id": game.id, "giver_id": "", "recipient_id": ""}
                            for a in game.assignments.all()]})
    if not admin_ok(game, request):
        return Response({"error": "Valid admin code required."}, status=403)
    action = request.data.get("action")
    if request.method == "DELETE":
        game.delete()
        return Response({"ok": True})
    if request.method == "PATCH" and action == "reset":
        game.assignments.all().delete()
        game.status = "open"
        game.save(update_fields=["status"])
        return Response({"game": GameSerializer(game).data})
    if request.method == "POST" and action == "generate":
        people = list(game.participants.all())
        if len(people) < 2:
            return Response({"error": "You need at least 2 participants."}, status=400)
        if game.assignments.exists():
            return Response({"error": "Assignments already generated."}, status=409)
        chooser = random.SystemRandom()
        recipients = people[:]
        while any(giver.pk == recipient.pk for giver, recipient in zip(people, recipients)):
            chooser.shuffle(recipients)
        with transaction.atomic():
            Assignment.objects.bulk_create([
                Assignment(game=game, giver=giver, recipient=recipient)
                for giver, recipient in zip(people, recipients)
            ])
            game.status = "locked"
            game.save(update_fields=["status"])
        return Response({"ok": True})
    return Response({"error": "Unsupported action."}, status=400)


@api_view(["POST"])
@permission_classes([AllowAny])
def join(request):
    code = str(request.data.get("access_code", "")).strip().upper()
    key = str(request.data.get("game_code", "")).strip()
    game = Game.objects.filter(pk__iexact=key).first() or Game.objects.filter(game_name__iexact=key).first()
    if game is None:
        return Response({"error": "No game found with that code or name."}, status=404)
    person = game.participants.filter(access_code__iexact=code).first()
    if person is None:
        return Response({"error": "That access code doesn't match anyone in this game."}, status=403)
    assignment = Assignment.objects.filter(game=game, giver=person).select_related("recipient").first()
    recipient = assignment.recipient if assignment else None
    return Response({"game": GameSerializer(game).data, "participant": ParticipantSerializer(person).data,
        "wishlist": WishlistSerializer(person.wishlist.all(), many=True).data,
        "recipient": PublicParticipantSerializer(recipient).data if recipient else None,
        "recipient_wishlist": WishlistSerializer(recipient.wishlist.all(), many=True).data if recipient else []})


@api_view(["POST", "PATCH", "DELETE"])
@permission_classes([AllowAny])
def participants(request, participant_id=None):
    if request.method == "POST" and participant_id is None:
        game = get_object_or_404(Game, pk=request.data.get("game_id"))
        if not admin_ok(game, request):
            return Response({"error": "Valid admin code required."}, status=403)
        if game.status == "locked":
            return Response({"error": "Reset the game before editing participants."}, status=409)
        p = Participant.objects.create(game=game, name=str(request.data.get("name", "")).strip())
        return Response({"participant": ParticipantSerializer(p).data}, status=201)
    p = get_object_or_404(Participant.objects.select_related("game"), pk=participant_id)
    if not admin_ok(p.game, request):
        return Response({"error": "Valid admin code required."}, status=403)
    if p.game.status == "locked":
        return Response({"error": "Reset the game before editing participants."}, status=409)
    if request.method == "DELETE":
        p.delete()
        return Response({"ok": True})
    if request.data.get("action") == "regenerate":
        p.access_code = make_code()
    elif "name" in request.data:
        p.name = str(request.data["name"]).strip()
    p.save()
    return Response({"participant": ParticipantSerializer(p).data})


@api_view(["POST", "PATCH", "DELETE"])
@permission_classes([AllowAny])
def wishlist(request, item_id=None):
    if request.method == "POST" and item_id is None:
        p = get_object_or_404(Participant, pk=request.data.get("participant_id"))
        if p.access_code.upper() != str(request.data.get("access_code", "")).strip().upper():
            return Response({"error": "Valid participant access code required."}, status=403)
        serializer = WishlistSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = WishlistItem.objects.create(participant=p, **serializer.validated_data)
        return Response({"item": WishlistSerializer(item).data}, status=201)
    item = get_object_or_404(WishlistItem.objects.select_related("participant"), pk=item_id)
    if item.participant.access_code.upper() != str(request.data.get("access_code", "")).strip().upper():
        return Response({"error": "Valid participant access code required."}, status=403)
    if request.method == "DELETE":
        item.delete()
        return Response({"ok": True})
    serializer = WishlistSerializer(item, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({"item": serializer.data})
