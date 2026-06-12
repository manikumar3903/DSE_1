from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Leave
from .serializers import LeaveSerializer


@api_view(['GET'])
def leave_list(request):
    leaves = Leave.objects.all().order_by('-applied_on')
    serializer = LeaveSerializer(leaves, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def add_leave(request):
    serializer = LeaveSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def leave_detail(request, id):
    try:
        leave = Leave.objects.get(id=id)
    except Leave.DoesNotExist:
        return Response({'error': 'Leave not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(LeaveSerializer(leave).data)

    if request.method in ('PUT', 'PATCH'):
        partial = request.method == 'PATCH'
        serializer = LeaveSerializer(leave, data=request.data, partial=partial)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    leave.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
