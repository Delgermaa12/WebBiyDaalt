import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  courseAPI, 
  favoriteAPI, 
  authAPI,
  userAPI,
  schoolAPI 
} from '../services/usedAPI.js';
import { generateAvatar } from './utils';

const Favorites = () => {
  const [favCourses, setFavCourses] = useState([]);
  const [favStudents, setFavStudents] = useState([]);
  const [favGroups, setFavGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Generate a colour palette
  const generateColour = (index) => {
    const colours = [
      '#60A5FA', '#34D399', '#F59E0B', '#EC4899', 
      '#8B5CF6', '#06B6D4', '#F97316', '#10B981'
    ];
    return colours[index % colours.length];
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get favorite IDs from localStorage
      const favCoursesData = await favoriteAPI.getFavoriteCourses();
      const favStudentsData = await favoriteAPI.getFavoriteStudents();
      const favGroupsData = await favoriteAPI.getFavoriteGroups();

      const favCourseIds = favCoursesData.items || [];
      const favStudentIds = favStudentsData.items || [];
      const favGroupIds = favGroupsData.items || [];

      // Get current user
      const userData = await authAPI.getCurrentUser();
      
      // Get user's schools
      const schoolsData = await userAPI.getUserSchools(userData.id);
      const schoolId = schoolsData.items && schoolsData.items.length > 0 
        ? schoolsData.items[0].id 
        : null;

      if (schoolId) {
        // Load favorite courses
        if (favCourseIds.length > 0) {
          const coursesData = await courseAPI.getMyCourses();
          const courses = (coursesData.items || [])
            .filter(c => favCourseIds.includes(c.id))
            .map((course, index) => ({
              id: course.id,
              title: course.name || 'Хичээл',
              colour: course.colour || generateColour(index),
              studentCount: 0 // Will be populated below
            }));

          // Get student counts
          const coursesWithCounts = await Promise.all(
            courses.map(async (course) => {
              try {
                const usersData = await courseAPI.getCourseUsers(course.id).catch(() => ({ items: [] }));
                const studentCount = (usersData.items || []).filter(u => u.role_id === 4).length;
                return { ...course, studentCount };
              } catch (err) {
                return course;
              }
            })
          );

          setFavCourses(coursesWithCounts);
        }

        // Load favorite students
        if (favStudentIds.length > 0) {
          const schoolUsersData = await schoolAPI.getSchoolUsers(schoolId);
          const students = (schoolUsersData.items || [])
            .filter(user => user.role_id === 4 && favStudentIds.includes(user.id))
            .map(student => ({
              id: student.id,
              name: student.name || 'Student',
              code: student.code || student.email || 'N/A',
              email: student.email,
              avatarColor: '#' + Math.floor(Math.random()*16777215).toString(16)
            }));

          setFavStudents(students);
        }

        // Load favorite groups
        if (favGroupIds.length > 0) {
          const coursesData = await courseAPI.getMyCourses();
          const allGroups = [];

          for (const course of (coursesData.items || [])) {
            try {
              const groupsData = await courseAPI.getCourseGroups(course.id).catch(() => ({ items: [] }));
              const groups = (groupsData.items || [])
                .filter(g => favGroupIds.includes(g.id))
                .map(group => ({
                  id: group.id,
                  name: group.name || 'Group',
                  courseId: course.id,
                  courseTitle: course.name || 'Хичээл',
                  courseColour: course.colour || generateColour(0)
                }));
              allGroups.push(...groups);
            } catch (err) {
              console.error(`Error loading groups for course ${course.id}:`, err);
            }
          }

          setFavGroups(allGroups);
        }
      }

    } catch (err) {
      console.error('Error loading favorites:', err);
      setError(err.message || 'Таалагдсан зүйлсийг ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (type, id) => {
    try {
      await favoriteAPI.toggleFavorite(type, id);
      
      // Update local state
      if (type === 'course') {
        setFavCourses(prev => prev.filter(c => c.id !== id));
      } else if (type === 'student') {
        setFavStudents(prev => prev.filter(s => s.id !== id));
      } else if (type === 'group') {
        setFavGroups(prev => prev.filter(g => g.id !== id));
      }
    } catch (err) {
      console.error('Error removing favorite:', err);
      alert('Таалагдсаныг устгахад алдаа гарлаа');
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center">
        <div className="text-center text-slate-500">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">Уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <div className="text-center text-red-500">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-xl mb-2">Алдаа гарлаа</p>
          <p className="text-slate-500 mb-6">{error}</p>
          <button
            onClick={loadFavorites}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Дахин оролдох
          </button>
        </div>
      </main>
    );
  }

  const totalFavorites = favCourses.length + favStudents.length + favGroups.length;

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <svg className="w-8 h-8 text-pink-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
          Таалагдсан зүйлс
        </h2>
        
        <div className="flex items-center gap-2 px-4 py-2 bg-pink-50 rounded-lg">
          <span className="text-sm font-medium text-slate-700">Нийт {totalFavorites}</span>
        </div>
      </div>

      {/* Empty State */}
      {totalFavorites === 0 ? (
        <div className="text-center py-20">
          <svg className="w-24 h-24 mx-auto mb-6 text-slate-200" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
          <h3 className="text-2xl font-semibold text-slate-700 mb-3">Таалагдсан зүйлс байхгүй байна</h3>
          <p className="text-slate-500 mb-6">
            Хичээл, суралцагч эсвэл багийг таалагдсан болгохын тулд зүрхэн дээр дарна уу
          </p>
          <button
            onClick={() => navigate('/team4/teacher/courses')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Хичээл үзэх
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Favorite Courses */}
          {favCourses.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                <h3 className="text-xl font-semibold text-slate-800">Хичээлүүд</h3>
                <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {favCourses.length}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favCourses.map(course => (
                  <div 
                    key={course.id} 
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${course.colour}20` }}
                      >
                        <svg 
                          className="w-6 h-6" 
                          fill="none" 
                          stroke={course.colour} 
                          strokeWidth="2" 
                          viewBox="0 0 24 24"
                        >
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                      </div>
                      <button
                        onClick={() => handleRemoveFavorite('course', course.id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                        title="Таалагдсаныг болиулах"
                      >
                        <svg className="w-5 h-5 text-pink-500 group-hover:text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                        </svg>
                      </button>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-slate-800 mb-2 line-clamp-2">
                      {course.title}
                    </h4>
                    <p className="text-sm text-slate-600 mb-4 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                      {course.studentCount} сурагч
                    </p>
                    
                    <button
                      onClick={() => navigate(`/team4/teacher/course/${course.id}`)}
                      className="w-full px-4 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                    >
                      Нээх
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          
          {/* Favorite Students */}
          {favStudents.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <h3 className="text-xl font-semibold text-slate-800">Суралцагчид</h3>
                <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  {favStudents.length}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favStudents.map(student => (
                  <div 
                    key={student.id} 
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <img
                        src={generateAvatar(
                          student.name.split(' ').map(s => s.charAt(0)).join(''),
                          student.avatarColor
                        )}
                        alt={student.name}
                        className="w-14 h-14 rounded-full border-3 border-slate-100"
                      />
                      <button
                        onClick={() => handleRemoveFavorite('student', student.id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                        title="Таалагдсаныг болиулах"
                      >
                        <svg className="w-5 h-5 text-pink-500 group-hover:text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                        </svg>
                      </button>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-slate-800 mb-1">
                      {student.name}
                    </h4>
                    <p className="text-sm text-slate-600 mb-4">{student.code}</p>
                    
                    <button
                      onClick={() => navigate(`/team4/teacher/student/${student.id}`)}
                      className="w-full px-4 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                    >
                      Нээх
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          
          {/* Favorite Groups */}
          {favGroups.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-3-3.85" />
                  <path d="M7 21v-2a4 4 0 0 1 3-3.85" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <h3 className="text-xl font-semibold text-slate-800">Багууд</h3>
                <span className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  {favGroups.length}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favGroups.map(group => (
                  <div 
                    key={group.id} 
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all"
                    style={{ backgroundColor: `${group.courseColour}05` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div 
                        className="px-3 py-1.5 rounded-lg text-white font-semibold text-sm"
                        style={{ backgroundColor: group.courseColour }}
                      >
                        {group.name}
                      </div>
                      <button
                        onClick={() => handleRemoveFavorite('group', group.id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                        title="Таалагдсаныг болиулах"
                      >
                        <svg className="w-5 h-5 text-pink-500 group-hover:text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                        </svg>
                      </button>
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-4">{group.courseTitle}</p>
                    
                    <button
                      onClick={() => navigate(`/team4/teacher/group/${group.id}`)}
                      className="w-full px-4 py-2.5 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors"
                    >
                      Нээх
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
};

export default Favorites;