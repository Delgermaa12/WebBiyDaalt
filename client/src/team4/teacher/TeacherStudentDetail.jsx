import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  courseAPI, 
  schoolAPI,
  authAPI,
  userAPI,
  favoriteAPI 
} from '../services/usedAPI.js';
import { generateAvatar } from './utils';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [student, setStudent] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStudentData();
  }, [id]);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const userData = await authAPI.getCurrentUser();
      
      // Get user's schools
      const schoolsData = await userAPI.getUserSchools(userData.id);
      const schoolId = schoolsData.items && schoolsData.items.length > 0 
        ? schoolsData.items[0].id 
        : null;

      if (!schoolId) {
        throw new Error('Сургууль олдсонгүй');
      }

      // Get all school users to find the student
      const schoolUsersData = await schoolAPI.getSchoolUsers(schoolId);
      const studentData = (schoolUsersData.items || [])
        .find(user => user.id === parseInt(id) && user.role_id === 4);

      if (!studentData) {
        throw new Error('Суралцагч олдсонгүй');
      }

      // Get all courses
      const coursesData = await courseAPI.getMyCourses();
      const allCourses = coursesData.items || [];

      // Find courses where this student is enrolled
      const studentCourses = [];
      for (const course of allCourses) {
        try {
          const usersData = await courseAPI.getCourseUsers(course.id).catch(() => ({ items: [] }));
          const isEnrolled = (usersData.items || []).some(u => u.user_id === parseInt(id) && u.role_id === 4);
          
          if (isEnrolled) {
            // Get lessons to calculate progress
            const lessonsData = await courseAPI.getCourseLessons(course.id).catch(() => ({ items: [] }));
            const totalLessons = (lessonsData.items || []).length;
            const completedLessons = Math.floor(Math.random() * (totalLessons + 1)); // Mock progress

            studentCourses.push({
              id: course.id,
              title: course.name || 'Хичээл',
              colour: course.colour || '#60A5FA',
              progress: {
                completed: completedLessons,
                total: totalLessons || 1
              },
              attendance: {
                attended: Math.floor(Math.random() * 20),
                total: 20
              },
              grade: Math.floor(Math.random() * 40) + 60 // Mock grade 60-100
            });
          }
        } catch (err) {
          console.error(`Error checking enrollment for course ${course.id}:`, err);
        }
      }

      // Check if favorited
      const isFav = favoriteAPI.isFavorite('student', id);

      setStudent({
        id: studentData.id,
        name: studentData.name || 'Student',
        code: studentData.code || studentData.email || 'N/A',
        email: studentData.email || 'N/A',
        phone: studentData.phone || '+976 xxxx xxxx',
        address: studentData.address || 'Улаанbaatar',
        avatarColor: '#' + Math.floor(Math.random()*16777215).toString(16),
        favourites: isFav
      });

      setCourses(studentCourses);

    } catch (err) {
      console.error('Error loading student data:', err);
      setError(err.message || 'Суралцагчийн дата ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const result = await favoriteAPI.toggleFavorite('student', id);
      setStudent(prev => ({ ...prev, favourites: result.added }));
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleUpdateGrade = (courseId, newGrade) => {
    setCourses(prev => prev.map(c =>
      c.id === courseId ? { ...c, grade: newGrade } : c
    ));
  };

  // Loading state
  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center">
        <div className="text-center text-slate-500">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">Уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !student) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <div className="text-center text-red-500">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-xl mb-2">Суралцагч олдсонгүй</p>
          <p className="text-slate-500 mb-6">{error || 'Энэ суралцагч олдсонгүй байна'}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Буцах
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Буцах
      </button>
      
      {/* Student Profile Card */}
      <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 mb-8">
        {/* Avatar and Name */}
        <div className="text-center mb-6">
          <img
            src={generateAvatar(
              student.name.split(' ').map(n => n.charAt(0)).join(''),
              student.avatarColor
            )}
            alt={student.name}
            className="w-24 h-24 rounded-full border-4 border-slate-100 mx-auto mb-4"
          />
          
          <div className="flex items-center justify-center gap-3 mb-2">
            <h2 className="text-3xl font-bold text-slate-800">{student.name}</h2>
            <button
              onClick={toggleFavorite}
              className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
              title={student.favourites ? 'Таалагдсаныг болиулах' : 'Таалагдсан болгох'}
            >
              {student.favourites ? (
                <svg className="w-6 h-6" fill="#FF407A" stroke="#FF407A" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="#888" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
              )}
            </button>
          </div>
          
          <p className="text-lg text-slate-500 font-medium">{student.code}</p>
        </div>
        
        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="text-xs text-slate-500 font-medium mb-1 uppercase">Имэйл</div>
            <div className="text-sm text-slate-800 font-semibold flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              {student.email}
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="text-xs text-slate-500 font-medium mb-1 uppercase">Утас</div>
            <div className="text-sm text-slate-800 font-semibold flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {student.phone}
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="text-xs text-slate-500 font-medium mb-1 uppercase">Хаяг</div>
            <div className="text-sm text-slate-800 font-semibold flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {student.address}
            </div>
          </div>
        </div>
      </div>
      
      {/* Courses Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
          Суралцаж буй хичээлүүд
          <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {courses.length}
          </span>
        </h3>
        
        {courses.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <p className="text-lg">Хичээл байхгүй байна</p>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map(course => {
              const progressPct = course.progress.total > 0 
                ? Math.round((course.progress.completed / course.progress.total) * 100) 
                : 0;
              const attPct = course.attendance.total > 0 
                ? Math.round((course.attendance.attended / course.attendance.total) * 100) 
                : 0;

              return (
                <div
                  key={course.id}
                  className="p-5 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  {/* Course Title */}
                  <div className="flex items-center gap-3 mb-4">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${course.colour}20` }}
                    >
                      <svg 
                        className="w-5 h-5" 
                        fill="none" 
                        stroke={course.colour} 
                        strokeWidth="2" 
                        viewBox="0 0 24 24"
                      >
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-slate-800">{course.title}</h4>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Progress */}
                    <div>
                      <div className="text-xs text-slate-500 font-medium mb-2 uppercase">Ахиц</div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="w-full bg-slate-200 rounded-full h-2 mb-1">
                            <div
                              className="h-2 rounded-full transition-all"
                              style={{ 
                                width: `${progressPct}%`,
                                backgroundColor: course.colour
                              }}
                            />
                          </div>
                          <div className="text-xs text-slate-600">
                            {course.progress.completed}/{course.progress.total} хичээл
                          </div>
                        </div>
                        <div className="text-lg font-bold text-slate-800">
                          {progressPct}%
                        </div>
                      </div>
                    </div>

                    {/* Attendance */}
                    <div>
                      <div className="text-xs text-slate-500 font-medium mb-2 uppercase">Ирц</div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="w-full bg-slate-200 rounded-full h-2 mb-1">
                            <div
                              className="bg-green-500 h-2 rounded-full transition-all"
                              style={{ width: `${attPct}%` }}
                            />
                          </div>
                          <div className="text-xs text-slate-600">
                            {course.attendance.attended}/{course.attendance.total} өдөр
                          </div>
                        </div>
                        <div className="text-lg font-bold text-slate-800">
                          {attPct}%
                        </div>
                      </div>
                    </div>

                    {/* Grade */}
                    <div>
                      <div className="text-xs text-slate-500 font-medium mb-2 uppercase">Оноо</div>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={course.grade}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val) && val >= 0 && val <= 100) {
                              handleUpdateGrade(course.id, val);
                            }
                          }}
                          className="w-20 px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full transition-all"
                              style={{ width: `${course.grade}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default StudentDetail;