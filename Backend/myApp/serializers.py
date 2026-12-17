from rest_framework import serializers
from .models import Game, Participant, WishlistItem


class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ("id", "game_name", "status", "created_at")


class ParticipantSerializer(serializers.ModelSerializer):
    game_id = serializers.CharField(read_only=True)

    class Meta:
        model = Participant
        fields = ("id", "game_id", "name", "access_code")


class PublicParticipantSerializer(serializers.ModelSerializer):
    game_id = serializers.CharField(read_only=True)

    class Meta:
        model = Participant
        fields = ("id", "game_id", "name")


class WishlistSerializer(serializers.ModelSerializer):
    participant_id = serializers.CharField(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ("id", "participant_id", "item_name", "description", "image", "product_url")
