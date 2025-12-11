import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const MyGrades = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadStudentGrades();
    }
  }, [user]);

  const loadStudentGrades = async () => {
    try {
      setLoading(true);
      
      // Оюутны хичээлүүд
      const userCourses = await api.fetchUserCourses(user.id);
      setCourses(userCourses?.items || []);
      
      // Хичээл бүрийн дүнг авах
      const allGrades = [];
      for (const course of userCourses?.items || []) {
        try {
          const gradebook = await api.fetchCourseGradebook(course.course_id);
          const studentGrade = gradebook?.items?.find(g => g.user_id === user.id);
          
          if (studentGrade) {
            allGrades.push({
              ...studentGrade,
              courseName: course.course || `Хичээл ${course.course_id}`
            });
          }
        } catch (error) {
          console.error(`Error loading grades for course ${course.course_id}:`, error);
        }
      }
      
      setGrades(allGrades);
    } catch (error) {
      console.error('Error loading student grades:', error);
    } finally {
      setLoading(false);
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Миний дүн</h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-700">
              {user?.first_name} {user?.last_name}
            </h2>
            <p className="text-gray-600">{user?.email || user?.username}</p>
          </div>
          
          {grades.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Дүнгийн мэдээлэл олдсонгүй</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Хичээл
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Оноо
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Дүн
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Бүлэг
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {grades.map((grade, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {grade.courseName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{grade.grade_point || 0}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          (grade.grade_point || 0) >= 60 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {(grade.grade_point || 0) >= 60 ? 'Тэнцсэн' : 'Тэнцээгүй'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {grade.group || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyGrades;