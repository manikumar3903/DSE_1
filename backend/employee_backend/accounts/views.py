from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Employee
from .serializers import EmployeeSerializer
from datetime import date

@api_view(['POST'])
def login_view(request):

    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(
        username=username,
        password=password
    )

    if user:
        employee = Employee.objects.get(user=user)

        return Response({
            "success": True,
            "user_id": user.id,
            "username": user.username,
            "employee_id": employee.id
        })

    return Response({
        "success": False,
        "message": "Invalid username or password"
    }, status=401)

@api_view(['GET'])
def dashboard(request, user_id):

    employee = Employee.objects.get(
        user_id=user_id
    )

    serializer = EmployeeSerializer(employee)

    return Response(serializer.data)

@api_view(['GET'])
def employee_list(request):

    employees = Employee.objects.all()

    serializer = EmployeeSerializer(
        employees,
        many=True
    )

    return Response(serializer.data)
    
@api_view(['POST'])
def add_employee(request):

    user = User.objects.create_user(
        username=request.data['username'],
        password=request.data['password']
    )

    employee = Employee.objects.create(
        
        user=user,
        employee_code=request.data['employee_code'],
        first_name=request.data['first_name'],
        last_name=request.data['last_name'],
        email=request.data['email'],
        department=request.data['department'],
        designation=request.data['designation'],
        salary=request.data['salary'],
        mobile=request.data['mobile'],
        status=request.data['status']
    )

    serializer = EmployeeSerializer(employee)

    return Response(serializer.data)

@api_view(['GET'])
def employee_detail(request, id):

    employee = Employee.objects.get(id=id)

    serializer = EmployeeSerializer(employee)

    return Response(serializer.data)

@api_view(['PUT'])
def update_employee(request, id):

    employee = Employee.objects.get(id=id)

    serializer = EmployeeSerializer(
        employee,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors)

@api_view(['DELETE'])
def delete_employee(request, id):

    employee = Employee.objects.get(id=id)

    employee.delete()

    return Response({
        "message": "Deleted Successfully"
    })


@api_view(['GET'])
def stats(request):
    from attendance.models import Info
    from datetime import date

    today = date.today()
    total_employees  = Employee.objects.count()
    present_today    = Info.objects.filter(attendance_date=today, status='Present').count()
    on_leave_today   = Info.objects.filter(attendance_date=today, status='Leave').count()
    total_departments = Employee.objects.values('department').distinct().count()

    try:
        from leave.models import Leave
        pending_leaves = Leave.objects.filter(status='Pending').count()
    except Exception:
        pending_leaves = 0

    return Response({
        'total_employees':   total_employees,
        'present_today':     present_today,
        'on_leave_today':    on_leave_today,
        'total_departments': total_departments,
        'pending_leaves':    pending_leaves,
    })