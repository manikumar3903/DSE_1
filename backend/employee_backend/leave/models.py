from django.db import models
from accounts.models import Employee


class Leave(models.Model):
    LEAVE_TYPES = [
        ('Annual',    'Annual Leave'),
        ('Sick',      'Sick Leave'),
        ('Emergency', 'Emergency Leave'),
        ('Unpaid',    'Unpaid Leave'),
    ]
    STATUS_CHOICES = [
        ('Pending',  'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]

    employee   = models.ForeignKey(Employee, on_delete=models.CASCADE)
    leave_type = models.CharField(max_length=20, choices=LEAVE_TYPES)
    start_date = models.DateField()
    end_date   = models.DateField()
    reason     = models.TextField()
    status     = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    applied_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee} - {self.leave_type} ({self.start_date} to {self.end_date})"
