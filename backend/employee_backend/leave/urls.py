from django.urls import path
from . import views

urlpatterns = [
    path('leave/',          views.leave_list),
    path('leave/add/',      views.add_leave),
    path('leave/<int:id>/', views.leave_detail),
]
