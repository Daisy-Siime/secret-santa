from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from myApp import views


# Wire up our API using automatic URL routing.
# Additionally, we include login URLs for the browsable API.
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/games/', views.games),
    path('api/games/<str:game_id>/', views.game_detail),
    path('api/join/', views.join),
    path('api/participants/', views.participants),
    path('api/participants/<str:participant_id>/', views.participants),
    path('api/wishlist/', views.wishlist),
    path('api/wishlist/<str:item_id>/', views.wishlist),
    path('api-auth/', include('rest_framework.urls')),
    path('', TemplateView.as_view(template_name='index.html'), name='frontend'),
    re_path(r'^(?!api/|api-auth/|admin/|static/).+$', TemplateView.as_view(template_name='index.html'), name='frontend-fallback'),
]
