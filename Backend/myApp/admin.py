from django.contrib import admin
from .models import Assignment, Game, Participant, WishlistItem

admin.site.register((Game, Participant, Assignment, WishlistItem))
