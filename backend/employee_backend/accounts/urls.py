from django.urls import path

from .views import *

urlpatterns = [

    path('login/', login_view),

    path('dashboard/<int:user_id>/',dashboard),

    path(
        'employees/',
        employee_list
    ),

    path(
        'employees/add/',
        add_employee
    ),

    path(
        'employees/<int:id>/',
        employee_detail
    ),

    path(
        'employees/edit/<int:id>/',
        update_employee
    ),

    path(
        'employees/delete/<int:id>/',
        delete_employee
    ),

    path('stats/', stats),
]