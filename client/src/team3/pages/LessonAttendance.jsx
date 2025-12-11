import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const LessonAttendance = () => {
  const { courseId, lessonId } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceTypes, setAttendanceTypes] = useState([]);

  useEffect(() => {
    if (lessonId) {
      loadLessonData();
    }
  }, [lessonId]);

  const loadLessonData = async () => {
    try {
      setLoading(true);
      
      // Сэдвийн мэдээлэл
      const lessonData = await api.fetchLesson(lessonId);
      setLesson(lessonData);
      
      // Ирцийн мэдээлэл
      const attendanceData = await api.fetchLessonAttendances(lessonId);
      setAttendances(attendanceData?.items || []);
      
      // Хичээлийн сурагчид
      const usersData = await api.fetchCourseUsers(courseId);
      const studentList = usersData?.items?.filter(u => 
        u.role?.toLowerCase().includes('student')
      ) || [];
      setStudents(studentList);
      
      // Ирцийн төрлүүд
      const typesData = await api.fetchAttendanceTypes();
      setAttendanceTypes(typesData?.items || []);
      
    } catch (error) {
      console.error('Error loading lesson data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAttendance = async (userId, typeId) => {
    try {
      await api.updateAttendance(lessonId, userId, { type_id: typeId });
      loadLessonData(); // Шинэчлэх
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert('Ирцийг шинэчлэхэд алдаа гарлаа');
    }
  };

  const getAttendanceTypeName = (typeId) => {
    const type = attendanceTypes.find(t => t.id === typeId);
    return type?.name || `Төрөл ${typeId}`;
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
          {lesson?.name || 'Сэдэв'} - Ирц
        </h1>
        <p className="text-gray-600 mt-2">
          Хичээл: {courseId} | Нийт оюутан: {students.length}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Оюутан
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Бүлэг
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ирцийн төрөл
                </th>
                {user?.role?.toLowerCase().includes('teacher') && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Үйлдэл
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => {
                const attendance = attendances.find(a => a.user_id === student.user_id);
                const currentTypeId = attendance?.type_id;
                
                return (
                  <tr key={student.user_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {student.user || `Оюутан ${student.user_id}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.group || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        currentTypeId === 1 
                          ? 'bg-green-100 text-green-800' 
                          : currentTypeId === 2
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {getAttendanceTypeName(currentTypeId) || 'Ирээгүй'}
                      </span>
                    </td>
                    {user?.role?.toLowerCase().includes('teacher') && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <select
                          value={currentTypeId || ''}
                          onChange={(e) => handleUpdateAttendance(student.user_id, e.target.value)}
                          className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                        >
                          <option value="">Сонгох</option>
                          {attendanceTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {students.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">Оюутан олдсонгүй</p>
          </div>
        )}
      </div>
      
      <div className="mt-6">
        <Link
          to={`/team3/course/${courseId}/attendances`}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Буцах
        </Link>
      </div>
    </div>
  );
};

export default LessonAttendance;