import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Weekly schedule component for the teacher dashboard. It renders a
 * grid from 8:00 to 18:30 in 30‑minute increments, and places each
 * course at its scheduled times. Courses are coloured dynamically
 * and are clickable to open the course detail view.
 * 
 * Note: Since the API doesn't provide schedule data yet, this displays
 * a mock schedule. Update the generateMockSchedule function when
 * real schedule data becomes available.
 */
const TeacherSchedule = ({ courses = [] }) => {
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

  // Build schedule entries from courses
  const scheduleEntries = courses.slice(0, 6).flatMap((course, index) => {
    // Use real schedule if available, otherwise generate mock data
    const schedule = course.schedule || generateMockSchedule(course, index);
    
    return schedule.map(s => ({
      day: s.day,
      startTime: s.start,
      endTime: s.end,
      subject: course.title || 'Хичээл',
      colour: course.colour || generateColour(index),
      url: `/team4/teacher/course/${course.id}`
    }));
  });

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysMongolian = ['Ням', 'Дав', 'Мяг', 'Лха', 'Пүр', 'Баа', 'Бям'];

  // Convert HH:MM to minutes for placement
  const timeToMinutes = (time) => {
    if (!time) return 0;
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  // Empty state
  if (courses.length === 0) {
    return (
      <div style={{ 
        width: '100%', 
        background: '#ffffff', 
        borderRadius: '0.75rem', 
        padding: '1rem', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        minHeight: '300px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: '#64748B' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ margin: '0 auto 1rem' }}>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <p>Хуваарь байхгүй байна</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      width: '100%', 
      background: '#ffffff', 
      borderRadius: '0.75rem', 
      padding: '1rem', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)' 
    }}>
      <h3 style={{ 
        marginBottom: '1rem', 
        color: '#1E293B', 
        textAlign: 'center',
        fontSize: '1.1rem',
        fontWeight: '600'
      }}>
        Долоо хоногийн хуваарь
      </h3>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ 
          minWidth: '800px', 
          display: 'grid', 
          gridTemplateColumns: '80px repeat(7, 1fr)', 
          border: '1px solid #E2E8F0', 
          fontSize: '0.8rem',
          borderRadius: '0.5rem',
          overflow: 'hidden'
        }}>
          {/* Header row */}
          <div style={{ 
            borderRight: '1px solid #E2E8F0', 
            borderBottom: '1px solid #E2E8F0', 
            padding: '0.75rem 0.5rem', 
            background: '#F8FAFC', 
            fontWeight: 600,
            color: '#475569'
          }}>
            Цаг
          </div>
          {days.map((d, idx) => (
            <div 
              key={d} 
              style={{ 
                borderRight: '1px solid #E2E8F0', 
                borderBottom: '1px solid #E2E8F0', 
                padding: '0.75rem 0.5rem', 
                textAlign: 'center', 
                background: '#F8FAFC', 
                fontWeight: 600,
                color: '#475569'
              }}
            >
              <div>{d}</div>
              <div style={{ fontSize: '0.7rem', color: '#64748B', marginTop: '2px' }}>
                {daysMongolian[idx]}
              </div>
            </div>
          ))}
          
          {/* Time slots from 8:00 to 18:30 */}
          {Array.from({ length: 22 }).map((_, rowIndex) => {
            const hour = 8 + Math.floor(rowIndex / 2);
            const minute = rowIndex % 2 === 0 ? '00' : '30';
            const timeLabel = `${hour}:${minute}`;
            const slotStart = timeToMinutes(timeLabel);
            const slotEnd = slotStart + 30;
            
            return (
              <React.Fragment key={`row-${rowIndex}`}> 
                {/* Time column */}
                <div style={{ 
                  borderRight: '1px solid #E2E8F0', 
                  borderBottom: '1px solid #E2E8F0', 
                  padding: '0.5rem', 
                  background: '#F9FAFB',
                  color: '#64748B',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {timeLabel}
                </div>
                
                {/* Day columns */}
                {days.map((d, dayIndex) => {
                  // Find classes overlapping this slot
                  const matches = scheduleEntries.filter(cls => {
                    if (cls.day !== dayIndex) return false;
                    const clsStart = timeToMinutes(cls.startTime);
                    const clsEnd = timeToMinutes(cls.endTime);
                    return clsStart < slotEnd && clsEnd > slotStart;
                  });
                  
                  return (
                    <div 
                      key={`${d}-${rowIndex}`} 
                      style={{ 
                        position: 'relative', 
                        borderRight: '1px solid #E2E8F0', 
                        borderBottom: '1px solid #E2E8F0', 
                        height: '40px',
                        background: rowIndex % 2 === 0 ? '#FFFFFF' : '#FAFBFC'
                      }}
                    >
                      {matches.map((cls, idx) => {
                        const clsStart = timeToMinutes(cls.startTime);
                        const clsEnd = timeToMinutes(cls.endTime);
                        const startsInSlot = clsStart >= slotStart && clsStart < slotEnd;
                        
                        if (!startsInSlot) return null;
                        
                        const duration = clsEnd - clsStart;
                        const barHeight = (duration / 30) * 40;
                        const offset = ((clsStart - slotStart) / 30) * 40;
                        
                        return (
                          <Link 
                            to={cls.url} 
                            key={idx} 
                            style={{ textDecoration: 'none' }}
                          >
                            <div
                              style={{
                                position: 'absolute',
                                left: '4px',
                                right: '4px',
                                top: `${offset + 4}px`,
                                height: `${barHeight - 8}px`,
                                background: cls.colour,
                                borderRadius: '0.375rem',
                                color: '#ffffff',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.7rem',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                padding: '4px'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.02)';
                                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                              }}
                            >
                              <div style={{ 
                                fontWeight: 600, 
                                textAlign: 'center',
                                lineHeight: '1.2',
                                marginBottom: '2px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                width: '100%'
                              }}>
                                {cls.subject}
                              </div>
                              <div style={{ 
                                fontSize: '0.6rem', 
                                opacity: 0.95,
                                whiteSpace: 'nowrap'
                              }}>
                                {cls.startTime} – {cls.endTime}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      
      {/* Legend */}
      {scheduleEntries.length > 0 && (
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem',
          background: '#F8FAFC',
          borderRadius: '0.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          justifyContent: 'center'
        }}>
          {[...new Set(scheduleEntries.map(e => e.subject))].map((subject, idx) => {
            const entry = scheduleEntries.find(e => e.subject === subject);
            return (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.85rem',
                  color: '#475569'
                }}
              >
                <span 
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '3px',
                    background: entry.colour,
                    display: 'inline-block',
                    marginRight: '6px'
                  }}
                />
                <span>{subject}</span>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Mock data notice - remove when real schedule data is available */}
      <div style={{
        marginTop: '0.75rem',
        padding: '0.5rem',
        background: '#FEF3C7',
        borderRadius: '0.375rem',
        fontSize: '0.8rem',
        color: '#92400E',
        textAlign: 'center'
      }}>
        ℹ️ Энэ нь жишээ хуваарь. Бодит хуваарийн дата API-д нэмэгдсэний дараа шинэчлэгдэнэ.
      </div>
    </div>
  );
};

export default TeacherSchedule;