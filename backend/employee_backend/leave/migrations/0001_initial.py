from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('accounts', '0010_alter_employee_doj'),
    ]

    operations = [
        migrations.CreateModel(
            name='Leave',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('leave_type', models.CharField(
                    choices=[
                        ('Annual',    'Annual Leave'),
                        ('Sick',      'Sick Leave'),
                        ('Emergency', 'Emergency Leave'),
                        ('Unpaid',    'Unpaid Leave'),
                    ],
                    max_length=20
                )),
                ('start_date', models.DateField()),
                ('end_date',   models.DateField()),
                ('reason',     models.TextField()),
                ('status', models.CharField(
                    choices=[
                        ('Pending',  'Pending'),
                        ('Approved', 'Approved'),
                        ('Rejected', 'Rejected'),
                    ],
                    default='Pending',
                    max_length=20
                )),
                ('applied_on', models.DateTimeField(auto_now_add=True)),
                ('employee', models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    to='accounts.employee'
                )),
            ],
        ),
    ]
