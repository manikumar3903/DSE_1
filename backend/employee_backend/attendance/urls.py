from django.urls import path
from . import views

urlpatterns = [
    path("attendance/", views.attendance_list),
    path("attendance/add/", views.add_attendance),
     path("attendance/<int:id>/", views.attendance_detail),
]