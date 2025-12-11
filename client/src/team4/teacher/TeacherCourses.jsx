import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseAPI, favoriteAPI, authAPI, userAPI } from '../services/usedAPI.js';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Generate a colour palette
  const generateColour = (index) => {
    const colours = [
      '#60A5FA', // Blue
      '#34D399', // Green
      '#F59E0B', // Amber
      '#EC4899', // Pink
      '#8B5CF6', // Purple
      '#06B6D4', // Cyan
      '#F97316', // Orange
      '#10B981', // Emerald
      '#EF4444', // Red
      '#A78BFA', // Light Purple
    ];
    return colours[index % colours.length];
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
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

      // Get courses
      const coursesData = await courseAPI.getMyCourses();
      const coursesArray = coursesData.items || [];

      // Get detailed info for each course
      const detailedCourses = await Promise.all(
        coursesArray.map(async (course, index) => {
          try {
            // Get course users (to count students)
            const usersData = await courseAPI.getCourseUsers(course.id).catch(() => ({ items: [] }));
            const students = (usersData.items || []).filter(u => u.role_id === 4);
            
            // Get course teachers
            const teachers = (usersData.items || []).filter(u => u.role_id === 3 || u.role_id === 20);
            const teacherName = teachers.length > 0 ? teachers[0].name : 'Багш';

            // Check if favorited
            const isFav = favoriteAPI.isFavorite('course', course.id);

            return {
              id: course.id,
              title: course.name || 'Хичээл',
              description: course.description || '',
              teacher: teacherName,
              students: students.map(s => s.user_id),
              colour: course.colour || generateColour(index),
              image: course.image || null,
              favourites: isFav,
              created_at: course.created_at,
              updated_at: course.updated_at
            };
          } catch (err) {
            console.error(`Error loading details for course ${course.id}:`, err);
            return {
              id: course.id,
              title: course.name || 'Хичээл',
              description: course.description || '',
              teacher: 'Багш',
              students: [],
              colour: generateColour(index),
              image: null,
              favourites: false,
              created_at: course.created_at,
              updated_at: course.updated_at
            };
          }
        })
      );

      setCourses(detailedCourses);
    } catch (err) {
      console.error('Error loading courses:', err);
      setError(err.message || 'Хичээл ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.teacher.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFavourite = async (e, courseId) => {
    e.stopPropagation();
    
    try {
      const result = await favoriteAPI.toggleFavorite('course', courseId);
      
      // Update local state
      setCourses(prevCourses =>
        prevCourses.map(c =>
          c.id === courseId ? { ...c, favourites: result.added } : c
        )
      );
    } catch (err) {
      console.error('Error toggling favourite:', err);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main style={{ 
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '1rem',
        minHeight: 'calc(100vh - 200px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ textAlign: 'center', color: '#64748B' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid #E2E8F0',
            borderTopColor: '#3B82F6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <p style={{ fontSize: '1.1rem' }}>Хичээлүүдийг уншиж байна...</p>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main style={{ 
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '1rem',
        minHeight: 'calc(100vh - 200px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ textAlign: 'center', color: '#EF4444' }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ margin: '0 auto 1rem' }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Алдаа гарлаа</p>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>{error}</p>
          <button
            onClick={loadCourses}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Дахин оролдох
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <style>{`
        .teacher-main-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem;
          min-height: calc(100vh - 200px);
        }
        
        .teacher-main-container h2 {
          margin: 1rem 0;
          font-size: 1.75rem;
          color: #1E293B;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .teacher-course-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        
        .teacher-course-stats {
          display: flex;
          gap: 1.5rem;
          font-size: 0.9rem;
          color: #64748B;
        }
        
        .teacher-course-stat {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .teacher-course-search {
          margin: 1.5rem 0;
          position: relative;
        }
        
        .teacher-course-search input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 3rem;
          border: 1px solid #E2E8F0;
          border-radius: 0.5rem;
          font-size: 1rem;
        }
        
        .teacher-course-search input:focus {
          outline: none;
          border-color: #3B82F6;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
        }
        
        .teacher-course-search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94A3B8;
        }
        
        .teacher-courses-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-top: 1.5rem;
        }
        
        .teacher-course-card {
          cursor: pointer;
          border-radius: 0.75rem;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #E2E8F0;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          position: relative;
        }
        
        .teacher-course-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 16px rgba(0,0,0,0.08);
          border-color: #CBD5E1;
        }
        
        .teacher-course-img {
          width: 80px;
          height: 60px;
          border-radius: 0.5rem;
          flex-shrink: 0;
          object-fit: cover;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .teacher-course-info {
          flex: 1;
          min-width: 0;
        }
        
        .teacher-course-info h4 {
          margin: 0 0 0.25rem 0;
          font-size: 1rem;
          color: #1E293B;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .teacher-course-info p {
          margin: 0;
          font-size: 0.85rem;
          color: #64748B;
        }
        
        .teacher-course-info .tiny {
          font-size: 0.75rem;
          color: #94A3B8;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          margin-top: 0.25rem;
        }
        
        .teacher-icon-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.375rem;
          border-radius: 0.375rem;
          transition: background-color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .teacher-icon-button:hover {
          background-color: rgba(0, 0, 0, 0.05);
        }
        
        .teacher-empty-state {
          text-align: center;
          padding: 4rem 1rem;
          color: #64748B;
        }
        
        .teacher-empty-state svg {
          margin: 0 auto 1.5rem;
          opacity: 0.3;
        }
        
        .teacher-empty-state h3 {
          margin: 0 0 0.5rem 0;
          color: #1E293B;
        }
        
        .teacher-empty-state p {
          margin: 0;
          font-size: 0.95rem;
        }
      `}</style>
      
      <main className="teacher-main-container">
        <div className="teacher-course-header">
          <h2>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            Хичээлүүд
          </h2>
        </div>
        
        <div className="teacher-course-search">
          <svg className="teacher-course-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Хичээлийн нэр, тайлбар эсвэл багшийн нэрээр хайх..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        {filteredCourses.length === 0 ? (
          <div className="teacher-empty-state">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <h3>{searchQuery ? 'Хичээл олдсонгүй' : 'Хичээл байхгүй байна'}</h3>
            <p>
              {searchQuery 
                ? `"${searchQuery}" гэсэн хайлтаар хичээл олдсонгүй. Өөр нэр хайж үзнэ үү.`
                : 'Танд одоогоор хичээл байхгүй байна.'}
            </p>
          </div>
        ) : (
          <div className="teacher-courses-list">
            {filteredCourses.map(course => (
              <div
                key={course.id}
                className="teacher-course-card"
                onClick={() => navigate(`/team4/teacher/course/${course.id}`)}
              >
                {course.image ? (
                  <img src={course.image} alt={course.title} className="teacher-course-img" />
                ) : (
                  <div 
                    className="teacher-course-img" 
                    style={{ background: course.colour }}
                  >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    </svg>
                  </div>
                )}
                
                <div className="teacher-course-info">
                  <h4 title={course.title}>{course.title}</h4>
                  <p>{course.teacher}</p>
                  <p className="tiny">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    {course.students.length} сурагч
                  </p>
                </div>
                
                <button
                  className="teacher-icon-button"
                  onClick={(e) => toggleFavourite(e, course.id)}
                  title={course.favourites ? 'Таалагдсаныг болиулах' : 'Таалагдсан болгох'}
                >
                  {course.favourites ? (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#FF407A" stroke="#FF407A" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                  ) : (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Courses;