import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const AttendanceRequests = () => {
  const { courseId, lessonId } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [lesson, setLesson] = useState(null);

  useEffect(() => {
    if (lessonId) {
      loadRequests();
    }
  }, [lessonId]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      
      // Сэдвийн мэдээлэл
      const lessonData = await api.fetchLesson(lessonId);
      setLesson(lessonData);
      
      // Ирцийн мэдээлэл
      const attendanceData = await api.fetchLessonAttendances(lessonId);
      const allAttendances = attendanceData?.items || [];
      
      // Хүсэлттэй ирцүүд (ирээгүй эсвэл чөлөөтэй ирцүүд)
      const requestAttendances = allAttendances.filter(a => a.type_id !== 1);
      setRequests(requestAttendances);
      
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (attendanceId, userId) => {
    try {
      // Энд хүсэлтийг баталгаажуулах логик
      // API дахь PUT endpoint ашиглана
      await api.updateAttendance(lessonId, userId, { type_id: 3 }); // Жишээ болгон 3-р төрөлд шилжүүлэх
      loadRequests(); // Шинэчлэх
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Хүсэлтийг баталгаажуулахад алдаа гарлаа');
    }
  };

  const handleRejectRequest = async (attendanceId, userId) => {
    try {
      // Хүсэлтийг татгалзах
      await api.updateAttendance(lessonId, userId, { type_id: 2 }); // Жишээ болгон 2-р төрөлд шилжүүлэх
      loadRequests(); // Шинэчлэх
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Хүсэлтийг татгалзахад алдаа гарлаа');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          {lesson?.name || 'Сэдэв'} - Чөлөөний хүсэлтүүд
        </h1>
        <p className="text-gray-600 mt-2">
          Нийт хүсэлт: {requests.length}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {requests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Хүсэлт олдсонгүй</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Оюутан
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ирцийн төрөл
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Үйлдэл
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Шийдвэр
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        Оюутан {request.user_id}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        request.type_id === 3 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {request.type_id === 3 ? 'Чөлөөтэй' : 'Ирээгүй'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(request.created_on).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApproveRequest(request.id, request.user_id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Зөвшөөрөх
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id, request.user_id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Тэтгэхгүй
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceRequests;