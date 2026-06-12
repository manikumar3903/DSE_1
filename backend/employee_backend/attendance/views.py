from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from attendance.models import Info
from .serializers import InfoSerializer
from rest_framework import status

@api_view(["GET"])
def attendance_list(request):
    print("--------------Attendance list requested")
    records = Info.objects.all()
    serializer = InfoSerializer(records, many=True)
    return Response(serializer.data)


@api_view(["POST"])
def add_attendance(request):
    serializer = InfoSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=400)
# Create your views here.
@api_view(["GET", "PUT", "DELETE"])
def attendance_detail(request, id):
    try:
        attendance = Info.objects.get(id=id)
    except Info.DoesNotExist:
        return Response(
            {"error": "Attendance not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        serializer = InfoSerializer(attendance)
        return Response(serializer.data)

    if request.method == "PUT":
        serializer = InfoSerializer(
            attendance,
            data=request.data,
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    # DELETE
    attendance.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)