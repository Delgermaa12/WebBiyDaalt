import React, { useState, useEffect, use } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  courseAPI,
  lessonAPI,
  favoriteAPI,
  authAPI,
  schoolAPI,
  groupAPI,
} from '../services/usedAPI.js';
import { generateAvatar } from './utils';
import { Edit, Trash } from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  console.log('Course ID from URL params:', id);
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [thiscourseId, setThisCourseId] = useState(id);
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [activeTab, setActiveTab] = useState('lessons');
  const [expandedWeek, setExpandedWeek] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupPriority, setGroupPriority] = useState(groups.length + 1);
  useEffect(() => {
    loadCourseData();
  }, [id]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load course details
      const courseData = await courseAPI.getCourseById(id);

      // Load course users (students and teachers)
      const usersData = await courseAPI
        .getCourseUsers(id)
        .catch(() => ({ items: [] }));
      const studentsList = (usersData.items || [])
        .filter(u => u.role_id === 50)
        .map(u => ({
          id: u.user_id,
          name: u.name || 'Student',
          code: u.code || u.email || 'N/A',
          email: u.email,
          avatarColor: '#' + Math.floor(Math.random() * 16777215).toString(16),
          favourites: false,
          progress: {},
          attendance: {},
          grades: {},
        }));

      // Load teachers
      const teachers = (usersData.items || []).filter(
        u => u.role_id === 3 || u.role_id === 20
      );
      const teacherName = teachers.length > 0 ? teachers[0].name : 'Багш';

      // Load lessons
      const lessonsData = await courseAPI
        .getCourseLessons(id)
        .catch(() => ({ items: [] }));
      const lessonsList = (lessonsData.items || []).map(lesson => ({
        id: lesson.id,
        title: lesson.name || 'Lesson',
        type:
          lesson.type_id === 1
            ? 'lecture'
            : lesson.type_id === 2
            ? 'video'
            : 'assignment',
        duration: '60 мин', // Mock duration
        content: lesson.content,
        parent_id: lesson.parent_id,
        priority: lesson.priority,
      }));

      // Load groups
      const groupsData = await courseAPI
        .getCourseGroups(id)
        .catch(() => ({ items: [] }));
      const groupsList = (groupsData.items || []).map(group => ({
        id: group.id,
        name: group.name || 'Group',
        courseId: id,
        members: [],
        assignments: [],
        labs: [],
        grades: {},
        favourites: false,
      }));

      // Check if course is favorited
      const isFav = favoriteAPI.isFavorite('course', id);

      setCourse({
        id: courseData.id,
        title: courseData.name || 'Хичээл',
        description: courseData.description || '',
        teacher: teacherName,
        colour: courseData.colour || '#60A5FA',
        image: courseData.image || null,
        favourites: isFav,
        students: studentsList.map(s => s.id),
      });

      setStudents(studentsList);
      setLessons(lessonsList);
      setGroups(groupsList);
    } catch (err) {
      console.error('Error loading course data:', err);
      setError(err.message || 'Хичээлийн дата ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = async () => {
    try {
      const result = await favoriteAPI.toggleFavorite('course', id);
      setCourse(prev => ({ ...prev, favourites: result.added }));
    } catch (err) {
      console.error('Error toggling favourite:', err);
    }
  };

  const handleAddLesson = async () => {
    const title = prompt('Шинэ хичээлийн нэрийг оруулна уу');
    if (!title) return;

    try {
      const lessonData = {
        name: title,
        type_id: 1, // Default to lecture
        priority: lessons.length + 1,
        content: '',
      };

      const newLesson = await courseAPI.createCourseLesson(id, lessonData);

      setLessons(prev => [
        ...prev,
        {
          id: newLesson.id,
          title: newLesson.name,
          type: 'lecture',
          duration: '60 мин',
        },
      ]);

      alert('Хичээл амжилттай нэмэгдлээ');
    } catch (err) {
      console.error('Error adding lesson:', err);
      alert('Хичээл нэмэхэд алдаа гарлаа: ' + err.message);
    }
  };

  const handleUpdateLesson = async lesson => {
    const newTitle = prompt('Хичээлийн нэрийг засах', lesson.name);
    if (!newTitle || newTitle === lesson.name) return;

    console.log('Updating lessonssss:', lesson);

    // API-д илгээх шинэ объект
    const updatedLessonData = {
      name: newTitle,
      content: lesson.content || '',
      course_id: thiscourseId, // одоогийн хичээлийн курсийн ID
      is_attendable: lesson.is_attendable ? 1 : 0,
      parent_id: lesson.parent_id || null,
      point: lesson.point || 0,
      priority: lesson.priority || 1,
      type_id: lesson.type_id || 1,
    };

    try {
      console.log('Sending updated data to API:', updatedLessonData);
      await lessonAPI.updateLesson(lesson.id, updatedLessonData);

      // UI-д шинэчилж харуулах
      setLessons(prev =>
        prev.map(l => (l.id === lesson.id ? { ...l, name: newTitle } : l))
      );

      alert('Хичээл амжилттай засагдлаа');
    } catch (err) {
      console.error('Error updating lesson:', err);
      alert('Хичээл засахад алдаа гарлаа: ' + err.message);
    }
  };

  const handleDeleteLesson = async lessonId => {
    console.log('Deleting lesson with ID:', lessonId);
    if (!confirm('Та энэ хичээлийг устгахдаа итгэлтэй байна уу?')) return;

    try {
      await lessonAPI.deleteLesson(lessonId);

      setLessons(prev => prev.filter(l => l.id !== lessonId));

      alert('Хичээл амжилттай устгагдлаа');
    } catch (err) {
      console.error('Error deleting lesson:', err);
      alert('Хичээл устгахад алдаа гарлаа: ' + err.message);
    }
  };

  const updateStudentFavourite = studentId => {
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId ? { ...s, favourites: !s.favourites } : s
      )
    );
  };

  const updateGroupFavourite = groupId => {
    setGroups(prev =>
      prev.map(g =>
        g.id === groupId ? { ...g, favourites: !g.favourites } : g
      )
    );
  };

  // Loading state
  if (loading) {
    return (
      <main className='max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center'>
        <div className='text-center text-slate-500'>
          <div className='w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4' />
          <p className='text-lg'>Уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !course) {
    return (
      <main className='max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center'>
        <div className='text-center text-red-500'>
          <svg
            className='w-16 h-16 mx-auto mb-4'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            viewBox='0 0 24 24'>
            <circle cx='12' cy='12' r='10' />
            <line x1='12' y1='8' x2='12' y2='12' />
            <line x1='12' y1='16' x2='12.01' y2='16' />
          </svg>
          <p className='text-xl mb-2'>Хичээл олдсонгүй</p>
          <p className='text-slate-500 mb-6'>
            {error || 'Энэ хичээл олдсонгүй байна'}
          </p>
          <button
            onClick={() => navigate('/team4/teacher/courses')}
            className='px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600'>
            Буцах
          </button>
        </div>
      </main>
    );
  }

  // Group lessons by week (mock implementation since API doesn't have weeks)
  const groupedLessons = [
    { title: '1-р долоо хоног', lessons: lessons.slice(0, 3) },
    { title: '2-р долоо хоног', lessons: lessons.slice(3, 6) },
    { title: '3-р долоо хоног', lessons: lessons.slice(6, 9) },
    { title: '4-р долоо хоног', lessons: lessons.slice(9) },
  ].filter(week => week.lessons.length > 0);

  return (
    <main className='max-w-7xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]'>
      {/* Course Header */}
      <div className='bg-white rounded-xl p-6 shadow-sm mb-6 flex justify-between items-start'>
        <div>
          <h2 className='text-2xl font-semibold text-slate-800 mb-2'>
            {course.title}
          </h2>
          <p className='text-slate-600'>Багш: {course.teacher}</p>
          <div className='flex gap-4 mt-3 text-sm text-slate-500'>
            <span className='flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
                <circle cx='9' cy='7' r='4' />
                <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
                <path d='M16 3.13a4 4 0 0 1 0 7.75' />
              </svg>
              {students.length} сурагч
            </span>
            <span className='flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <path d='M12 2L2 7l10 5 10-5-10-5z' />
                <path d='M2 17l10 5 10-5' />
                <path d='M2 12l10 5 10-5' />
              </svg>
              {lessons.length} хичээл
            </span>
            <span className='flex items-center gap-1'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <path d='M17 21v-2a4 4 0 0 0-3-3.85' />
                <path d='M7 21v-2a4 4 0 0 1 3-3.85' />
                <circle cx='12' cy='7' r='4' />
              </svg>
              {groups.length} баг
            </span>
          </div>
        </div>

        <button
          onClick={toggleFavourite}
          className='p-2 rounded-lg hover:bg-slate-50 transition-colors'>
          {course.favourites ? (
            <svg
              className='w-6 h-6'
              fill='#FF407A'
              stroke='#FF407A'
              strokeWidth='2'
              viewBox='0 0 24 24'>
              <path d='M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z' />
            </svg>
          ) : (
            <svg
              className='w-6 h-6'
              fill='none'
              stroke='#888'
              strokeWidth='2'
              viewBox='0 0 24 24'>
              <path d='M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z' />
            </svg>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className='flex gap-6 border-b-2 border-slate-200 mb-8'>
        <button
          onClick={() => setActiveTab('lessons')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'lessons'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}>
          Хичээлүүд
          {activeTab === 'lessons' && (
            <span className='absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t' />
          )}
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'students'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}>
          Суралцагчид
          {activeTab === 'students' && (
            <span className='absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t' />
          )}
        </button>
        <button
          onClick={() => setActiveTab('teams')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'teams'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}>
          Багууд
          {activeTab === 'teams' && (
            <span className='absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t' />
          )}
        </button>
      </div>

      {/* Lessons Tab */}
      {activeTab === 'lessons' && (
        <div>
          <div className='flex justify-between items-center mb-4'>
            <h3 className='text-lg font-semibold text-slate-800'>
              Хичээлийн агуулга
            </h3>
            <button
              onClick={handleAddLesson}
              className='px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium flex items-center gap-2'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <line x1='12' y1='5' x2='12' y2='19' />
                <line x1='5' y1='12' x2='19' y2='12' />
              </svg>
              Хичээл нэмэх
            </button>
          </div>

          {groupedLessons.length === 0 ? (
            <div className='text-center py-12 text-slate-500'>
              <svg
                className='w-16 h-16 mx-auto mb-4 opacity-30'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <rect x='3' y='4' width='18' height='18' rx='2' ry='2' />
                <line x1='16' y1='2' x2='16' y2='6' />
                <line x1='8' y1='2' x2='8' y2='6' />
                <line x1='3' y1='10' x2='21' y2='10' />
              </svg>
              <p className='text-lg'>Хичээл байхгүй байна</p>
            </div>
          ) : (
            groupedLessons.map((week, index) => (
              <div
                key={index}
                className='border border-slate-200 rounded-xl overflow-hidden mb-4 bg-white'>
                <div
                  onClick={() =>
                    setExpandedWeek(expandedWeek === index ? null : index)
                  }
                  className='bg-slate-50 p-4 font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors flex justify-between items-center'>
                  <span>
                    {week.title} ({week.lessons.length} хичээл)
                  </span>
                  <svg
                    className={`w-5 h-5 text-slate-600 transition-transform ${
                      expandedWeek === index ? 'rotate-180' : ''
                    }`}
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    viewBox='0 0 24 24'>
                    <polyline points='6 9 12 15 18 9' />
                  </svg>
                </div>

                {expandedWeek === index && (
                  <div className='p-4 border-t border-slate-200'>
                    {week.lessons.map(lesson => (
                      <div
                        key={lesson.id}
                        className='flex items-center gap-3 p-3 mb-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors'>
                        {/* Lesson Type Icon */}
                        <div className='flex-shrink-0'>
                          {lesson.type === 'video' ? (
                            <svg
                              className='w-5 h-5 text-blue-500'
                              fill='none'
                              stroke='currentColor'
                              strokeWidth='2'
                              viewBox='0 0 24 24'>
                              <polygon points='5 3 19 12 5 21 5 3' />
                            </svg>
                          ) : lesson.type === 'assignment' ? (
                            <svg
                              className='w-5 h-5 text-green-500'
                              fill='none'
                              stroke='currentColor'
                              strokeWidth='2'
                              viewBox='0 0 24 24'>
                              <rect
                                x='4'
                                y='4'
                                width='16'
                                height='16'
                                rx='2'
                                ry='2'
                              />
                              <path d='M8 12h8M8 16h5' />
                            </svg>
                          ) : (
                            <svg
                              className='w-5 h-5 text-amber-500'
                              fill='none'
                              stroke='currentColor'
                              strokeWidth='2'
                              viewBox='0 0 24 24'>
                              <path d='M5 4h14M5 8h14M5 12h14M5 16h14' />
                            </svg>
                          )}
                        </div>

                        <div className='flex-1 text-slate-700'>
                          {lesson.title}
                        </div>
                        <div className='text-sm text-slate-500 mr-2'>
                          {lesson.duration}
                        </div>

                        {/* Edit Button */}
                        <button
                          onClick={() =>
                            handleUpdateLesson(lesson, lesson.title)
                          }
                          className='p-2 rounded-lg hover:bg-white transition-colors'
                          title='Засах'>
                          <svg
                            className='w-4 h-4 text-blue-500'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            viewBox='0 0 24 24'>
                            <path d='M12 20h9' />
                            <path d='M16.5 3.5l4 4L7 21H3v-4L16.5 3.5z' />
                          </svg>
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteLesson(lesson.id)}
                          className='p-2 rounded-lg hover:bg-white transition-colors'
                          title='Устгах'>
                          <svg
                            className='w-4 h-4 text-red-500'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            viewBox='0 0 24 24'>
                            <polyline points='3 6 5 6 21 6' />
                            <path d='M19 6l-2 14H7L5 6' />
                            <path d='M10 11v6M14 11v6M5 6l1-2h12l1 2' />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div>
          <h3 className='text-lg font-semibold text-slate-800 mb-4'>
            Суралцагчид
          </h3>

          {students.length === 0 ? (
            <div className='text-center py-12 text-slate-500'>
              <svg
                className='w-16 h-16 mx-auto mb-4 opacity-30'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
                <circle cx='9' cy='7' r='4' />
                <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
                <path d='M16 3.13a4 4 0 0 1 0 7.75' />
              </svg>
              <p className='text-lg'>Сурагч байхгүй байна</p>
            </div>
          ) : (
            <div className='bg-white rounded-xl shadow-sm overflow-hidden'>
              <table className='w-full'>
                <thead>
                  <tr className='bg-slate-50'>
                    <th className='px-6 py-4 text-left text-sm font-semibold text-slate-600'>
                      Нэр
                    </th>
                    <th className='px-6 py-4 text-left text-sm font-semibold text-slate-600'>
                      Код
                    </th>
                    <th className='px-6 py-4 text-left text-sm font-semibold text-slate-600'>
                      Ахиц
                    </th>
                    <th className='px-6 py-4 text-left text-sm font-semibold text-slate-600'>
                      Ирц
                    </th>
                    <th className='px-6 py-4 text-left text-sm font-semibold text-slate-600'>
                      Оноо
                    </th>
                    <th className='px-6 py-4'></th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => {
                    const prog = student.progress[id] || {
                      completed: 0,
                      total: lessons.length || 1,
                    };
                    const progressPct =
                      prog.total > 0
                        ? Math.round((prog.completed / prog.total) * 100)
                        : 0;
                    const att = student.attendance?.[id] || {
                      attended: 0,
                      total: 10,
                    };
                    const attPct =
                      att.total > 0
                        ? Math.round((att.attended / att.total) * 100)
                        : 0;
                    const gradeVal =
                      student.grades?.[id] !== undefined
                        ? student.grades[id]
                        : 0;

                    return (
                      <tr
                        key={student.id}
                        onClick={() =>
                          navigate(`/team4/teacher/student/${student.id}`)
                        }
                        className='border-t border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors'>
                        <td className='px-6 py-4'>
                          <div className='flex items-center gap-3'>
                            <img
                              src={generateAvatar(
                                student.name
                                  .split(' ')
                                  .map(s => s.charAt(0))
                                  .join(''),
                                student.avatarColor
                              )}
                              alt={student.name}
                              className='w-8 h-8 rounded-full border-2 border-slate-100'
                            />
                            <span className='font-medium text-slate-700'>
                              {student.name}
                            </span>
                          </div>
                        </td>
                        <td className='px-6 py-4 text-slate-600'>
                          {student.code}
                        </td>
                        <td className='px-6 py-4 text-slate-600'>
                          {progressPct}%
                        </td>
                        <td className='px-6 py-4'>
                          <div className='w-24 bg-slate-200 rounded-full h-1.5 mb-1'>
                            <div
                              className='bg-green-500 h-1.5 rounded-full'
                              style={{ width: `${attPct}%` }}
                            />
                          </div>
                          <div className='text-xs text-slate-500'>
                            {att.attended}/{att.total} ({attPct}%)
                          </div>
                        </td>
                        <td className='px-6 py-4'>
                          <div className='flex items-center gap-2'>
                            <input
                              type='number'
                              min='0'
                              max='100'
                              value={gradeVal}
                              onClick={e => e.stopPropagation()}
                              onChange={e => {
                                const val = parseInt(e.target.value, 10);
                                if (!isNaN(val) && val >= 0 && val <= 100) {
                                  setStudents(prev =>
                                    prev.map(s =>
                                      s.id === student.id
                                        ? {
                                            ...s,
                                            grades: { ...s.grades, [id]: val },
                                          }
                                        : s
                                    )
                                  );
                                }
                              }}
                              className='w-16 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                            />
                            <div className='w-20 bg-slate-200 rounded-full h-1.5'>
                              <div
                                className='bg-blue-500 h-1.5 rounded-full'
                                style={{ width: `${gradeVal}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className='px-6 py-4'>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              updateStudentFavourite(student.id);
                            }}
                            className='p-2 rounded-lg hover:bg-slate-100 transition-colors'
                            title={
                              student.favourites
                                ? 'Таалагдсаныг болиулах'
                                : 'Таалагдсан болгох'
                            }>
                            {student.favourites ? (
                              <svg
                                className='w-5 h-5'
                                fill='#FF407A'
                                stroke='#FF407A'
                                strokeWidth='2'
                                viewBox='0 0 24 24'>
                                <path d='M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z' />
                              </svg>
                            ) : (
                              <svg
                                className='w-5 h-5'
                                fill='none'
                                stroke='#888'
                                strokeWidth='2'
                                viewBox='0 0 24 24'>
                                <path d='M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z' />
                              </svg>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Teams Tab */}
      {activeTab === 'teams' && (
        <div>
          <div className='flex justify-between'>
            <h3 className='text-lg font-semibold text-slate-800'>Багууд</h3>
            <button
              onClick={() => setShowAddModal(true)}
              className='px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium flex items-center gap-2'>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <line x1='12' y1='5' x2='12' y2='19' />
                <line x1='5' y1='12' x2='19' y2='12' />
              </svg>
              Баг нэмэх
            </button>
            {showAddModal && (
              <div className='fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center'>
                <div className='bg-white p-6 rounded-xl shadow-xl w-80 space-y-3'>
                  <h3 className='text-lg font-semibold'>Баг нэмэх</h3>

                  <input
                    className='w-full border rounded-lg p-2'
                    placeholder='Багийн нэр'
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                  />

                  <input
                    className='w-full border rounded-lg p-2'
                    type='number'
                    placeholder='Эрэмбэ'
                    value={groupPriority}
                    onChange={e =>
                      setGroupPriority(
                        parseInt(e.target.value) || groups.length + 1
                      )
                    }
                  />

                  <div className='flex justify-end gap-2 pt-2'>
                    <button
                      onClick={() => setShowAddModal(false)}
                      className='px-3 py-1 rounded-lg bg-gray-300'>
                      Болих
                    </button>

                    <button
                      onClick={async () => {
                        if (!groupName.trim()) return alert('Нэр хоосон байна');
                        try {
                          const newGroup = await courseAPI.createCourseGroup(
                            id,
                            {
                              name: groupName,
                              priority: groupPriority,
                            }
                          );
                          console.log('Shine  bag nebeh', newGroup);

                          setGroups(prev => [
                            ...prev,
                            {
                              id: newGroup.id,
                              name: newGroup.name,
                              courseId: id,
                              members: [],
                              assignments: [],
                              labs: [],
                              grades: {},
                              favourites: false,
                            },
                          ]);

                          setShowAddModal(false);
                          setGroupName('');
                          alert('Баг амжилттай нэмэгдлээ');
                        } catch (err) {
                          alert('Алдаа: ' + (err.message || ''));
                        }
                      }}
                      className='px-3 py-1 rounded-lg bg-blue-600 text-white'>
                      Нэмэх
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {groups.length === 0 ? (
            <div className='text-center py-12 text-slate-500'>
              <svg
                className='w-16 h-16 mx-auto mb-4 opacity-30'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                viewBox='0 0 24 24'>
                <path d='M17 21v-2a4 4 0 0 0-3-3.85' />
                <path d='M7 21v-2a4 4 0 0 1 3-3.85' />
                <circle cx='12' cy='7' r='4' />
              </svg>
              <p className='text-lg'>Энэ хичээлд багууд байхгүй байна</p>
            </div>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              {groups.map(group => {
                console.log('Rendering group:', group.id);
                const grades = group.grades ? Object.values(group.grades) : [];
                const avg = grades.length
                  ? Math.round(
                      grades.reduce((a, b) => a + b, 0) / grades.length
                    )
                  : 0;

                return (
                  <div
                    key={group.id}
                    onClick={() => navigate(`/team4/teacher/group/${group.id}`)}
                    className='relative bg-white border border-slate-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition-all'
                    style={{ backgroundColor: `${course.colour}10` }}>
                    <div
                      className='inline-block px-3 py-1 rounded-lg text-white font-semibold mb-3 text-sm'
                      style={{ backgroundColor: course.colour }}>
                      {group.name}
                    </div>

                    <div className='space-y-2 text-sm text-slate-600'>
                      <div className='flex items-center gap-2'>
                        <svg
                          className='w-4 h-4'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          viewBox='0 0 24 24'>
                          <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
                          <circle cx='9' cy='7' r='4' />
                          <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
                          <path d='M16 3.13a4 4 0 0 1 0 7.75' />
                        </svg>
                        Гишүүд: {group.members.length}
                      </div>
                      <div className='flex items-center gap-2'>
                        <svg
                          className='w-4 h-4'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          viewBox='0 0 24 24'>
                          <rect
                            x='4'
                            y='4'
                            width='16'
                            height='16'
                            rx='2'
                            ry='2'
                          />
                          <path d='M8 12h8M8 16h5' />
                        </svg>
                        Даалгавар: {group.assignments?.length || 0}
                      </div>
                      <div className='flex items-center gap-2'>
                        <svg
                          className='w-4 h-4'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          viewBox='0 0 24 24'>
                          <circle cx='12' cy='12' r='10' />
                          <path d='M12 6v6l4 2' />
                        </svg>
                        Лаб: {group.labs?.length || 0}
                      </div>
                      <div className='flex items-center gap-2 font-medium'>
                        <svg
                          className='w-4 h-4'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          viewBox='0 0 24 24'>
                          <polyline points='22 12 18 12 15 21 9 3 6 12 2 12' />
                        </svg>
                        Гүйцэтгэл: {avg}%
                      </div>
                    </div>

                    <button
                      onClick={async e => {
                        e.stopPropagation();
                        const newName = prompt(
                          'Багийн нэрийг засах',
                          group.name
                        );
                        if (!newName || newName === group.name) return;
                        let newPriority = group.priority || 1;
                        try {
                          newPriority = parseInt(
                            prompt(
                              'Эрэмбэ (тоо):',
                              (group.priority || 1).toString()
                            ),
                            10
                          );
                          if (isNaN(newPriority))
                            newPriority = group.priority || 1;
                        } catch {
                          newPriority = group.priority || 1;
                        }
                        try {
                          console.log('Updating group:', group);
                          await await groupAPI.updateGroup(group.id, {
                            course_id: group.courseId?.toString() ?? '200',
                            name: newName,
                            priority: newPriority,
                          });
                          setGroups(prev =>
                            prev.map(g =>
                              g.id === group.id
                                ? { ...g, name: newName, priority: newPriority }
                                : g
                            )
                          );
                          alert('Баг амжилттай засагдлаа');
                        } catch (err) {
                          alert(
                            'Баг засахад алдаа гарлаа: ' + (err.message || '')
                          );
                        }
                      }}
                      className='absolute top-4 right-12 p-2 rounded-lg hover:bg-white/50 transition-colors'
                      title='Баг засах'>
                      <Edit />
                    </button>
                    <button
                      onClick={async e => {
                        e.stopPropagation();
                        if (
                          !window.confirm(
                            'Энэ багийг устгахдаа итгэлтэй байна уу?'
                          )
                        ) 
                          return;

                        try {
                          await groupAPI.deleteGroup(group.id)
                            .then(r => console.log("SUCCESS:", r))
                            .catch(e => console.log("ERROR:", e));
                          setGroups(prev =>
                            prev.filter(g => g.id !== group.id)
                          );
                          alert('Баг амжилттай устгагдлаа');
                        } catch (err) {
                          alert(
                            'Баг устгахад алдаа гарлаа: ' + (err.message || '')
                          );
                        }
                      }}
                      className='absolute top-4 right-4 p-2 rounded-lg hover:bg-white/50 transition-colors'
                      title='Баг устгах'>
                      <Trash />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </main>
  );
};

export default CourseDetail;
