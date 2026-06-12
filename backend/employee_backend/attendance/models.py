from django.db import models
from accounts.models import Employee
from datetime import date

class Info(models.Model):
    employee = models.ForeignKey(
        Employee,on_delete=models.CASCADE
    )
   
    attendance_date = models.DateField(default=date.today)
    name = models.CharField(max_length=100,default='')
    
    STATUS_CHOICES = [
        ("Present", "Present"),
        ("Absent", "Absent"),
        ("Leave", "Leave"),
    ]

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="Present"
    )

    check_in = models.TimeField(
        null=True,
        blank=True
    )

    check_out = models.TimeField(
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.employee} - {self.attendance_date}"