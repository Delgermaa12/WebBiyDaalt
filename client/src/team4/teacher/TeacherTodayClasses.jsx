import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Renders a simple table listing the classes scheduled for today. If
 * there are no classes, an empty state message is displayed. Each
 * row links to the corresponding course detail view.
 * 
 * Note: Since the API doesn't provide schedule data yet, this uses
 * mock schedule data. Update when real schedule API is available.
 */
const TeacherTodayClasses = ({ courses = [] }) => {
  const todayIndex = new Date().getDay();
  const todayName = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'][todayIndex];
  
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
    ];
    return colours[index % colours.length];
  };

  /**
   * Generate mock schedule data for courses.
   * TODO: Replace this with real schedule data from API when available
   */
  const generateMockSchedule = (course, index) => {
    // Mock schedule patterns for demonstration
    const schedulePatterns = [
      [{ day: 1, start: '09:00', end: '10:30' }, { day: 3, start: '09:00', end: '10:30' }],
      [{ day: 2, start: '11:00', end: '12:30' }, { day: 4, start: '11:00', end: '12:30' }],
      [{ day: 1, start: '14:00', end: '15:30' }, { day: 3, start: '14:00', end: '15:30' }],
      [{ day: 2, start: '09:00', end: '10:30' }, { day: 5, start: '09:00', end: '10:30' }],
      [{ day: 1, start: '11:00', end: '12:30' }],
      [{ day: 3, start: '14:00', end: '16:00' }],
    ];
    
    return schedulePatterns[index % schedulePatterns.length] || [];
  };

  // Flatten schedules with course information
  const todays = courses.flatMap((course, index) => {
    // Use real schedule if available, otherwise generate mock data
    const schedule = course.schedule || generateMockSchedule(course, index);
    
    return schedule
      .filter(slot => slot.day === todayIndex)
      .map(slot => ({
        courseId: course.id,
        title: course.title || 'Хичээл',
        start: slot.start,
        end: slot.end,
        colour: course.colour || generateColour(index),
        studentCount: course.students ? course.students.length : 0
      }));
  }).sort((a, b) => a.start.localeCompare(b.start));

  // Calculate current time to highlight current/upcoming classes
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const getClassStatus = (startTime, endTime) => {
    if (currentTime < startTime) return 'upcoming';
    if (currentTime >= startTime && currentTime <= endTime) return 'current';
    return 'past';
  };

  return (
    <div style={{ 
      width: '100%', 
      background: '#ffffff', 
      borderRadius: '0.75rem', 
      padding: '1.5rem', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)' 
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '1rem' 
      }}>
        <h3 style={{ 
          margin: 0, 
          color: '#1E293B',
          fontSize: '1.1rem',
          fontWeight: '600'
        }}>
          Өнөөдрийн хичээлүүд
        </h3>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.9rem',
          color: '#64748B'
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{todayName} гараг</span>
        </div>
      </div>
      
      {todays.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem 1rem',
          color: '#64748B' 
        }}>
          <svg 
            width="64" 
            height="64" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            style={{ margin: '0 auto 1rem', opacity: 0.3 }}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p style={{ 
            margin: 0, 
            fontSize: '1rem',
            fontWeight: '500'
          }}>
            Өнөөдөр хичээлгүй байна
          </p>
          <p style={{ 
            margin: '0.5rem 0 0 0', 
            fontSize: '0.85rem',
            opacity: 0.7
          }}>
            Амралтын өдөр эсвэл хуваарь байхгүй байна
          </p>
        </div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse', 
              fontSize: '0.9rem',
              minWidth: '500px'
            }}>
              <thead>
                <tr style={{ background: '#F8FAFC' }}>
                  <th style={{ 
                    textAlign: 'left', 
                    padding: '0.75rem', 
                    borderBottom: '2px solid #E2E8F0',
                    color: '#475569',
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}>
                    Хичээл
                  </th>
                  <th style={{ 
                    textAlign: 'left', 
                    padding: '0.75rem', 
                    borderBottom: '2px solid #E2E8F0',
                    color: '#475569',
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}>
                    Эхлэх
                  </th>
                  <th style={{ 
                    textAlign: 'left', 
                    padding: '0.75rem', 
                    borderBottom: '2px solid #E2E8F0',
                    color: '#475569',
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}>
                    Дуусах
                  </th>
                  <th style={{ 
                    textAlign: 'left', 
                    padding: '0.75rem', 
                    borderBottom: '2px solid #E2E8F0',
                    color: '#475569',
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}>
                    Сурагчид
                  </th>
                  <th style={{ 
                    textAlign: 'center', 
                    padding: '0.75rem', 
                    borderBottom: '2px solid #E2E8F0',
                    color: '#475569',
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}>
                    Статус
                  </th>
                </tr>
              </thead>
              <tbody>
                {todays.map((cls, idx) => {
                  const status = getClassStatus(cls.start, cls.end);
                  return (
                    <tr 
                      key={idx} 
                      style={{ 
                        cursor: 'pointer',
                        background: status === 'current' ? '#FEF3C7' : 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (status !== 'current') {
                          e.currentTarget.style.background = '#F8FAFC';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (status !== 'current') {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      <td style={{ 
                        padding: '0.875rem 0.75rem', 
                        borderBottom: '1px solid #E2E8F0' 
                      }}>
                        <Link 
                          to={`/team4/teacher/course/${cls.courseId}`} 
                          style={{ 
                            color: cls.colour, 
                            textDecoration: 'none',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                        >
                          <span 
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              background: cls.colour,
                              display: 'inline-block'
                            }}
                          />
                          {cls.title}
                        </Link>
                      </td>
                      <td style={{ 
                        padding: '0.875rem 0.75rem', 
                        borderBottom: '1px solid #E2E8F0',
                        color: '#334155',
                        fontWeight: status === 'current' ? '600' : '400'
                      }}>
                        {cls.start}
                      </td>
                      <td style={{ 
                        padding: '0.875rem 0.75rem', 
                        borderBottom: '1px solid #E2E8F0',
                        color: '#334155',
                        fontWeight: status === 'current' ? '600' : '400'
                      }}>
                        {cls.end}
                      </td>
                      <td style={{ 
                        padding: '0.875rem 0.75rem', 
                        borderBottom: '1px solid #E2E8F0',
                        color: '#64748B'
                      }}>
                        {cls.studentCount} сурагч
                      </td>
                      <td style={{ 
                        padding: '0.875rem 0.75rem', 
                        borderBottom: '1px solid #E2E8F0',
                        textAlign: 'center'
                      }}>
                        {status === 'upcoming' && (
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            background: '#DBEAFE',
                            color: '#1E40AF',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            Удахгүй
                          </span>
                        )}
                        {status === 'current' && (
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            background: '#D1FAE5',
                            color: '#065F46',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            Явагдаж байна
                          </span>
                        )}
                        {status === 'past' && (
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            background: '#F1F5F9',
                            color: '#64748B',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            Дууссан
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {/* Summary */}
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            background: '#F8FAFC',
            borderRadius: '0.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.85rem',
            color: '#64748B'
          }}>
            <span>
              Нийт {todays.length} хичээл
            </span>
            <span>
              {todays.filter(c => getClassStatus(c.start, c.end) === 'current').length > 0 && (
                <>🟢 {todays.filter(c => getClassStatus(c.start, c.end) === 'current').length} явагдаж байна</>
              )}
              {todays.filter(c => getClassStatus(c.start, c.end) === 'upcoming').length > 0 && (
                <> • 🔵 {todays.filter(c => getClassStatus(c.start, c.end) === 'upcoming').length} удахгүй</>
              )}
            </span>
          </div>
        </>
      )}
      
      {/* Mock data notice - remove when real schedule data is available */}
      {todays.length > 0 && (
        <div style={{
          marginTop: '1rem',
          padding: '0.5rem',
          background: '#FEF3C7',
          borderRadius: '0.375rem',
          fontSize: '0.75rem',
          color: '#92400E',
          textAlign: 'center'
        }}>
          ℹ️ Энэ нь жишээ хуваарь. Бодит хуваарийн дата API-д нэмэгдсэний дараа шинэчлэгдэнэ.
        </div>
      )}
    </div>
  );
};

export default TeacherTodayClasses;