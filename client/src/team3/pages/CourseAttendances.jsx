import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const CourseAttendances = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      // Хичээлийн мэдээлэл
      const courseData = await api.fetchCourse(courseId);
      setCourse(courseData);
      
      // Сэдвүүд
      const lessonsData = await api.fetchCourseLessons(courseId);
      const attendableLessons = lessonsData?.items?.filter(l => l.is_attendable) || [];
      setLessons(attendanceLessons);
      
      // Сурагчид
      const usersData = await api.fetchCourseUsers(courseId);
      const studentList = usersData?.items?.filter(u => 
        u.role?.toLowerCase().includes('student')
      ) || [];
      setStudents(studentList);
      
    } catch (error) {
      console.error('Error loading course data:', error);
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          {course?.name || 'Хичээл'} - Ирцийн удирдлага
        </h1>
        <p className="text-gray-600 mt-2">
          Нийт {students.length} оюутан, {lessons.length} сэдэв
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lessons.map((lesson) => (
          <div key={lesson.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {lesson.name || `Сэдэв ${lesson.id}`}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Оноо: {lesson.point || 0}
                  </p>
                </div>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  Ирц бүртгэдэг
                </span>
              </div>
              
              <div className="flex justify-between mt-4">
                <Link
                  to={`/team3/course/${courseId}/attendances/${lesson.id}`}
                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                >
                  Ирцийг үзэх →
                </Link>
                
                {user?.role?.toLowerCase().includes('teacher') && (
                  <Link
                    to={`/team3/course/${courseId}/attendances/${lesson.id}/requests`}
                    className="text-orange-600 hover:text-orange-800 font-medium text-sm"
                  >
                    Хүсэлтүүд →
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {lessons.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Ирц бүртгэдэг сэдэв олдсонгүй</p>
        </div>
      )}
    </div>
  );
};

export default CourseAttendances;