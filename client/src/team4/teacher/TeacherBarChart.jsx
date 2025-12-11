import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

/**
 * Bar chart representing course completion rates or student distribution.
 * Since the API doesn't provide detailed assignment/lab completion data,
 * this chart shows either:
 * 1. Student count per course (as a percentage of total students)
 * 2. Mock completion rates for demonstration
 * 
 * Can be customized based on available API data.
 */
const TeacherBarChart = ({ courses = [], students = [], groups = [] }) => {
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

  // Calculate total students across all courses
  const totalStudents = students.length;

  // Prepare chart data - showing student distribution percentage per course
  const chartData = courses.slice(0, 6).map((course, idx) => {
    const studentCount = course.students ? course.students.length : 0;
    const percent = totalStudents > 0 
      ? Math.round((studentCount / totalStudents) * 100) 
      : 0;
    
    return {
      name: course.title?.length > 15 
        ? course.title.substring(0, 15) + '...' 
        : course.title || `Хичээл ${idx + 1}`,
      percent,
      studentCount,
      colour: course.colour || generateColour(idx)
    };
  });

  // Alternative: Show mock completion rates if student distribution isn't meaningful
  // Uncomment this section if you prefer to show completion rates
  /*
  const chartData = courses.slice(0, 6).map((course, idx) => {
    // Generate mock completion rate between 60-95%
    const percent = Math.floor(Math.random() * 35) + 60;
    
    return {
      name: course.title?.length > 15 
        ? course.title.substring(0, 15) + '...' 
        : course.title || `Хичээл ${idx + 1}`,
      percent,
      colour: course.colour || generateColour(idx)
    };
  });
  */

  // Empty state
  if (chartData.length === 0) {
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
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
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
        Хичээл бүрийн сурагчдын хувь
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart 
          data={chartData}
          margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
        >
          <XAxis 
            dataKey="name" 
            tick={{ fontSize: 11, fill: '#64748B' }}
            angle={-15}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            domain={[0, 100]} 
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 12, fill: '#64748B' }}
          />
          <Tooltip 
            formatter={(value, name, props) => {
              const studentCount = props.payload.studentCount;
              return [
                `${value}% (${studentCount || 0} сурагч)`,
                'Хувь хэмжээ'
              ];
            }}
            contentStyle={{
              background: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '0.5rem',
              padding: '0.75rem'
            }}
            labelStyle={{
              color: '#1E293B',
              fontWeight: '600',
              marginBottom: '0.25rem'
            }}
          />
          <Bar 
            dataKey="percent" 
            barSize={40} 
            isAnimationActive
            animationDuration={800}
            radius={[8, 8, 0, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.colour}
                opacity={0.9}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{
        marginTop: '1rem',
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {chartData.map((entry, idx) => (
          <div 
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '0.85rem',
              color: '#64748B'
            }}
          >
            <span 
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: entry.colour,
                display: 'inline-block',
                marginRight: '6px'
              }}
            />
            <span>{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeacherBarChart;