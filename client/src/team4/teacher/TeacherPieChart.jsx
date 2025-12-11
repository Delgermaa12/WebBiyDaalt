import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

/**
 * Pie chart displaying the distribution of students across the
 * teacher's courses. Each slice corresponds to a course and is
 * coloured dynamically. The chart animates on mount and includes
 * a legend for clarity.
 */
const TeacherPieChart = ({ courses = [], students = [] }) => {
  // Generate a colour palette for courses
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

  // Use only the first three courses for the dashboard
  const topCourses = courses.slice(0, 3);
  
  // Prepare chart data with student counts
  const chartData = topCourses.map((course, index) => ({
    name: course.title || 'Хичээл',
    value: course.students ? course.students.length : 0,
    colour: course.colour || generateColour(index)
  }));

  // If no data available, show empty state
  if (chartData.length === 0 || chartData.every(d => d.value === 0)) {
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
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <p>Одоогоор харуулах дата байхгүй байна</p>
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
        Ангиудын сурагчдын хуваарилалт
      </h3>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ width: '60%', minWidth: '250px', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                label={(entry) => entry.value > 0 ? entry.value : ''}
                isAnimationActive
                animationDuration={800}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.colour} 
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [`${value} сурагч`, 'Нийт']}
                contentStyle={{
                  background: '#ffffff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '0.5rem',
                  padding: '0.5rem'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{ 
          width: '35%', 
          minWidth: '200px',
          paddingLeft: '1rem' 
        }}>
          {chartData.map((entry, idx) => (
            <div 
              key={idx} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '0.75rem',
                padding: '0.5rem',
                borderRadius: '0.5rem',
                background: '#F8FAFC',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F1F5F9';
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#F8FAFC';
                e.currentTarget.style.transform = 'translateX(0)';
              }}
            >
              <span 
                style={{ 
                  width: '14px', 
                  height: '14px', 
                  borderRadius: '50%', 
                  background: entry.colour, 
                  display: 'inline-block', 
                  marginRight: '10px',
                  flexShrink: 0
                }} 
              />
              <div style={{ flex: 1 }}>
                <div style={{ 
                  color: '#334155', 
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  marginBottom: '2px'
                }}>
                  {entry.name}
                </div>
                <div style={{
                  color: '#64748B',
                  fontSize: '0.8rem'
                }}>
                  {entry.value} сурагч
                </div>
              </div>
            </div>
          ))}
          {topCourses.length < courses.length && (
            <div style={{
              marginTop: '1rem',
              padding: '0.5rem',
              textAlign: 'center',
              color: '#64748B',
              fontSize: '0.85rem'
            }}>
              +{courses.length - topCourses.length} бусад хичээл
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherPieChart;