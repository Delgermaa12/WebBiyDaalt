import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const AttendanceRequestForm = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState('');
  const [attendanceTypes, setAttendanceTypes] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Оюутны хичээлүүд
      const userCourses = await api.fetchUserCourses(user.id);
      setCourses(userCourses?.items || []);
      
      // Ирцийн төрлүүд
      const typesData = await api.fetchAttendanceTypes();
      const requestableTypes = typesData?.items?.filter(t => t.is_requestable) || [];
      setAttendanceTypes(requestableTypes);
      
      if (requestableTypes.length > 0) {
        setSelectedType(requestableTypes[0].id.toString());
      }
      
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      loadCourseLessons();
    }
  }, [selectedCourse]);

  const loadCourseLessons = async () => {
    try {
      const lessonsData = await api.fetchCourseLessons(selectedCourse);
      const attendableLessons = lessonsData?.items?.filter(l => l.is_attendable) || [];
      setLessons(attendanceLessons);
      setSelectedLesson(attendableLessons[0]?.id?.toString() || '');
    } catch (error) {
      console.error('Error loading lessons:', error);
      setLessons([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedLesson || !selectedType) {
      setMessage({ type: 'error', text: 'Бүх шаардлагатай талбаруудыг бөглөнө үү' });
      return;
    }

    try {
      setSending(true);
      setMessage({ type: '', text: '' });

      const requestData = {
        user_id: user.id.toString(),
        type_id: selectedType
      };

      if (reason) {
        requestData.reason = reason;
      }

      await api.createLeaveRequest(selectedLesson, requestData);
      
      setMessage({ 
        type: 'success', 
        text: 'Чөлөөний хүсэлт амжилттай илгээгдлээ' 
      });
      
      // Формыг цэвэрлэх
      setReason('');
      
    } catch (error) {
      console.error('Error submitting leave request:', error);
      setMessage({ 
        type: 'error', 
        text: 'Чөлөөний хүсэлт илгээхэд алдаа гарлаа. Дахин оролдоно уу.' 
      });
    } finally {
      setSending(false);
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
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Чөлөөний хүсэлт</h1>
      <p className="text-gray-600 mb-6">
        Өдрийн цагаар чөлөө авч, ирцийн төрөл солих хүсэлт илгээнэ үү
      </p>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-700 border border-green-200' 
            : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Хичээл сонгох
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Хичээл сонгох</option>
                {courses.map((course) => (
                  <option key={course.course_id} value={course.course_id}>
                    {course.course || `Хичээл ${course.course_id}`}
                  </option>
                ))}
              </select>
            </div>

            {selectedCourse && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Сэдэв сонгох
                </label>
                <select
                  value={selectedLesson}
                  onChange={(e) => setSelectedLesson(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Сэдэв сонгох</option>
                  {lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.name || `Сэдэв ${lesson.id}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Чөлөөний төрөл
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Чөлөөний төрөл сонгох</option>
                {attendanceTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} {type.priority ? `(${type.priority})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Шалтгаан (заавал биш)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Чөлөө авах шалтгаанаа бичнэ үү..."
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={sending || !selectedLesson || !selectedType}
                className={`px-6 py-2 rounded-md font-medium ${
                  sending || !selectedLesson || !selectedType
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {sending ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Илгээж байна...
                  </span>
                ) : (
                  'Чөлөөний хүсэлт илгээх'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttendanceRequestForm;