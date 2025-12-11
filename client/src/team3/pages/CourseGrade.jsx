import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const CourseGrade = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [gradebook, setGradebook] = useState([]);
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    loadGradebookData();
  }, [courseId]);

  const loadGradebookData = async () => {
    try {
      setLoading(true);
      
      // Хичээлийн мэдээлэл
      const courseData = await api.fetchCourse(courseId);
      setCourse(courseData);
      
      // Хичээлийн сурагчид
      const usersData = await api.fetchCourseUsers(courseId);
      const studentList = usersData?.items?.filter(u => 
        u.role?.toLowerCase().includes('student')
      ) || [];
      setStudents(studentList);
      
      // Журналын мэдээлэл
      const gradebookData = await api.fetchCourseGradebook(courseId);
      setGradebook(gradebookData?.items || []);
      
    } catch (error) {
      console.error('Error loading gradebook:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStudentGrade = (studentId) => {
    const studentGradebook = gradebook.find(g => g.user_id === studentId);
    return studentGradebook?.grade_point || 0;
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
          {course?.name || 'Хичээлийн журнал'}
        </h1>
        {course?.description && (
          <p className="text-gray-600 mt-2">{course.description}</p>
        )}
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
                  Оноо
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Дүн
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => {
                const grade = getStudentGrade(student.user_id);
                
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {grade}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        grade >= 60 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {grade >= 60 ? 'Тэнцсэн' : 'Тэнцээгүй'}
                      </span>
                    </td>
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
    </div>
  );
};

export default CourseGrade;