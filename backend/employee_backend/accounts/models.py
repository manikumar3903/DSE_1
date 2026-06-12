from datetime import date

from django.db import models 
from django.contrib.auth.models import User


class Employee(models.Model):
    user = models.OneToOneField(User,
        on_delete=models.CASCADE
    )
    employee_code = models.CharField(max_length=20)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    department = models.CharField(max_length=100)
    designation = models.CharField(max_length=100)
    doj = models.DateField(auto_now_add=True)
    mobile = models.CharField(max_length=15,null=True,blank=True)
    status = models.CharField(max_length=100,default='')
    salary = models.DecimalField(max_digits=10,decimal_places=2)

    def __str__(self):
        return self.first_name
