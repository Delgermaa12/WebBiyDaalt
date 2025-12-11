// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { uuid } from './utils';
// import {
//   teacherAPI,
//   courseAPI,
//   groupAPI,
//   notificationAPI,
//   favoriteAPI,
//   authAPI,
//   lessonAPI,
//   userAPI,
// } from '../services/usedAPI';

// const DataContext = createContext();
 
// export const useData = () => {
//   const context = useContext(DataContext);
//   if (!context) {
//     throw new Error('useData must be used within DataProvider');
//   }
//   return context;
// };

// export const DataProvider = ({ children }) => {
//   // const [profile, setProfile] = useState({
//   //   name: 'Б.Болд',
//   //   nick: 'Болд багш',
//   //   institution: 'ШУТИС-МХТС',
//   //   department: 'Мэдээллийн технологийн сургууль',
//   //   avatarColor: '#3B82F6'
//   // });

//   const [courses, setCourses] = useState([
//     {
//       id: 'course-1',
//       title: 'Web программчлал',
//       teacher: 'Б.Болд',
//       colour: '#FF6B6B',
//       students: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5', 'student-6', 'student-7', 'student-8', 'student-9', 'student-10'],
//       favourites: false,
//       image: null,
//       schedule: [
//         { day: 0, start: '09:40', end: '11:10' },
//         { day: 2, start: '13:20', end: '14:50' }
//       ],
//       weeks: Array.from({ length: 8 }).map((_, idx) => ({
//         title: `${idx + 1}-р долоо хоног: Сэдэв ${idx + 1}`,
//         lessons: idx === 0
//           ? [
//               { id: uuid(), title: 'HTML үндэс', type: 'video', duration: '45 мин' },
//               { id: uuid(), title: 'CSS үндэс', type: 'lecture', duration: '90 мин' }
//             ]
//           : []
//       }))
//     },
//     {
//       id: 'course-2',
//       title: 'Өгөгдлийн сан',
//       teacher: 'Б.Болд',
//       colour: '#4ECDC4',
//       students: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5', 'student-6', 'student-7', 'student-8', 'student-9', 'student-10'],
//       favourites: false,
//       image: null,
//       schedule: [
//         { day: 1, start: '11:20', end: '12:50' }
//       ],
//       weeks: Array.from({ length: 8 }).map((_, idx) => ({
//         title: `${idx + 1}-р долоо хоног: SQL сэдэв ${idx + 1}`,
//         lessons: idx === 0
//           ? [
//               { id: uuid(), title: 'SQL Танилцуулга', type: 'video', duration: '60 мин' }
//             ]
//           : []
//       }))
//     },
//     {
//       id: 'course-3',
//       title: 'Программчлалын үндэс',
//       teacher: 'Б.Болд',
//       colour: '#45B7D1',
//       students: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5', 'student-6', 'student-7', 'student-8', 'student-9', 'student-10'],
//       favourites: false,
//       image: null,
//       schedule: [
//         { day: 3, start: '15:00', end: '16:30' }
//       ],
//       weeks: Array.from({ length: 8 }).map((_, idx) => ({
//         title: `${idx + 1}-р долоо хоног: Python сэдэв ${idx + 1}`,
//         lessons: idx === 0
//           ? [
//               { id: uuid(), title: 'Python суулгах', type: 'lecture', duration: '30 мин' }
//             ]
//           : []
//       }))
//     }
//   ]);

//   const [students, setStudents] = useState([
//     {
//       id: 'student-1',
//       name: 'Д.Дорж',
//       code: 'SW21D001',
//       email: 'dorj@student.edu.mn',
//       phone: '99001122',
//       address: 'УБ хот',
//       avatarColor: '#FFA07A',
//       favourites: false,
//       progress: {
//         'course-1': { completed: 1, total: 2 },
//         'course-2': { completed: 0, total: 1 }
//       },
//       grades: {
//         'course-1': 85,
//         'course-2': 78
//       },
//       attendance: {
//         'course-1': { attended: 3, total: 4 },
//         'course-2': { attended: 1, total: 2 }
//       }
//     },
//     {
//       id: 'student-2',
//       name: 'Б.Бат',
//       code: 'SW21D002',
//       email: 'bat@student.edu.mn',
//       phone: '99112233',
//       address: 'УБ хот',
//       avatarColor: '#98D8C8',
//       favourites: false,
//       progress: {
//         'course-1': { completed: 2, total: 2 },
//         'course-3': { completed: 1, total: 1 }
//       },
//       grades: {
//         'course-1': 92,
//         'course-3': 88
//       },
//       attendance: {
//         'course-1': { attended: 4, total: 4 },
//         'course-3': { attended: 2, total: 2 }
//       }
//     },
//     {
//       id: 'student-3',
//       name: 'С.Сүх',
//       code: 'SW21D003',
//       email: 'sukh@student.edu.mn',
//       phone: '99223344',
//       address: 'УБ хот',
//       avatarColor: '#F7DC6F',
//       favourites: false,
//       progress: {
//         'course-1': { completed: 1, total: 2 },
//         'course-3': { completed: 0, total: 1 }
//       },
//       grades: {
//         'course-1': 70,
//         'course-3': 64
//       },
//       attendance: {
//         'course-1': { attended: 2, total: 4 },
//         'course-3': { attended: 1, total: 2 }
//       }
//     },
//     {
//       id: 'student-4',
//       name: 'Г.Ганболд',
//       code: 'SW21D004',
//       email: 'ganbold@student.edu.mn',
//       phone: '99334455',
//       address: 'УБ хот',
//       avatarColor: '#BB8FCE',
//       favourites: false,
//       progress: {
//         'course-2': { completed: 1, total: 1 },
//         'course-3': { completed: 1, total: 1 }
//       },
//       grades: {
//         'course-2': 95,
//         'course-3': 82
//       },
//       attendance: {
//         'course-2': { attended: 2, total: 2 },
//         'course-3': { attended: 2, total: 2 }
//       }
//     },
//     {
//       id: 'student-5',
//       name: 'Ө.Өнөр',
//       code: 'SW21D005',
//       email: 'onor@student.edu.mn',
//       phone: '99445566',
//       address: 'УБ хот',
//       avatarColor: '#85C1E2',
//       favourites: false,
//       progress: {
//         'course-3': { completed: 0, total: 1 }
//       },
//       grades: {
//         'course-3': 55
//       },
//       attendance: {
//         'course-3': { attended: 0, total: 1 }
//       }
//     },
//     {
//       id: 'student-6',
//       name: 'Л.Лхагва',
//       code: 'SW21D006',
//       email: 'lhagva@student.edu.mn',
//       phone: '99556677',
//       address: 'УБ хот',
//       avatarColor: '#E58E26',
//       favourites: false,
//       progress: {
//         'course-1': { completed: 0, total: 2 }
//       },
//       grades: {
//         'course-1': 60
//       },
//       attendance: {
//         'course-1': { attended: 1, total: 4 }
//       }
//     },
//     {
//       id: 'student-7',
//       name: 'М.Мөнх-Эрдэнэ',
//       code: 'SW21D007',
//       email: 'monh@student.edu.mn',
//       phone: '99667788',
//       address: 'УБ хот',
//       avatarColor: '#2ECC71',
//       favourites: false,
//       progress: {
//         'course-2': { completed: 1, total: 1 }
//       },
//       grades: {
//         'course-2': 88
//       },
//       attendance: {
//         'course-2': { attended: 2, total: 2 }
//       }
//     },
//     {
//       id: 'student-8',
//       name: 'С.Саруул',
//       code: 'SW21D008',
//       email: 'saruul@student.edu.mn',
//       phone: '99778899',
//       address: 'Дархан хот',
//       avatarColor: '#A569BD',
//       favourites: false,
//       progress: {
//         'course-3': { completed: 0, total: 1 }
//       },
//       grades: {
//         'course-3': 72
//       },
//       attendance: {
//         'course-3': { attended: 1, total: 1 }
//       }
//     },
//     {
//       id: 'student-9',
//       name: 'Б.Бямбасүрэн',
//       code: 'SW21D009',
//       email: 'byamba@student.edu.mn',
//       phone: '99889900',
//       address: 'Эрдэнэт хот',
//       avatarColor: '#F5B041',
//       favourites: false,
//       progress: {},
//       grades: {},
//       attendance: {}
//     },
//     {
//       id: 'student-10',
//       name: 'Д.Дөлгөөн',
//       code: 'SW21D010',
//       email: 'dulguun@student.edu.mn',
//       phone: '99887766',
//       address: 'УБ хот',
//       avatarColor: '#17A589',
//       favourites: false,
//       progress: {},
//       grades: {},
//       attendance: {}
//     }
//   ]);

//   const [groups, setGroups] = useState([
//     {
//       id: 'group-1',
//       courseId: 'course-1',
//       name: 'Баг 1',
//       colour: '#FF6B6B',
//       members: ['student-1', 'student-2'],
//       assignments: [
//         { id: uuid(), title: 'HTML даалгавар', date: '2025.11.15', complete: false }
//       ],
//       labs: [
//         { id: uuid(), title: 'CSS лаб', date: '2025.11.20', complete: false }
//       ],
//       favourites: false,
//       grades: { 'student-1': 85, 'student-2': 92 }
//     },
//     {
//       id: 'group-2',
//       courseId: 'course-1',
//       name: 'Баг 2',
//       colour: '#FF6B6B',
//       members: ['student-3'],
//       assignments: [],
//       labs: [],
//       favourites: false,
//       grades: { 'student-3': 70 }
//     },
//     {
//       id: 'group-3',
//       courseId: 'course-2',
//       name: 'Баг 1',
//       colour: '#4ECDC4',
//       members: ['student-1', 'student-4'],
//       assignments: [],
//       labs: [],
//       favourites: false,
//       grades: { 'student-1': 78, 'student-4': 95 }
//     },
//     {
//       id: 'group-4',
//       courseId: 'course-3',
//       name: 'Баг 1',
//       colour: '#45B7D1',
//       members: ['student-2', 'student-3'],
//       assignments: [],
//       labs: [],
//       favourites: false,
//       grades: { 'student-2': 88, 'student-3': 64 }
//     }
//   ]);

//   const [notifications, setNotifications] = useState([
//     {
//       id: 'notif-1',
//       type: 'system',
//       title: 'Системийн мэдэгдэл',
//       message: 'Системд шинэчлэлт хийгдлээ',
//       time: '2025-11-07T09:00:00',
//       read: false
//     },
//     {
//       id: 'notif-2',
//       type: 'course',
//       title: 'Хичээлийн мэдэгдэл',
//       message: 'Web программчлал хичээлд шинэ даалгавар нэмэгдлээ',
//       time: '2025-11-07T10:30:00',
//       read: false
//     },
//     {
//       id: 'notif-3',
//       type: 'system',
//       title: 'Системийн сануулга',
//       message: 'Та профайлаа шинэчлээрэй',
//       time: '2025-11-06T15:45:00',
//       read: true
//     },
//     {
//       id: 'notif-4',
//       type: 'course',
//       title: 'Өгөгдлийн сан даалгавар',
//       message: 'SQL үндэс даалгавар нэмэгдлээ',
//       time: '2025-11-05T13:00:00',
//       read: false
//     }
//   ]);

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         console.log('🔵 Starting to fetch teacher data...');
        
//         const currentUser = await authAPI.getCurrentUser();
//         console.log('✅ Current user:', currentUser);
        
//         if (currentUser) {
//           setProfile(prev => ({
//             ...prev,
//             name: currentUser.name || prev.name,
//             nick: currentUser.nick || prev.nick,
//             institution: currentUser.institution || prev.institution,
//             department: currentUser.department || prev.department,
//           }));
//         }

//         let teacherCourses = [];
//         try {
//           console.log('🔵 Fetching schools...');
//           const schools = await userAPI.getUserSchools(currentUser.id);
//           console.log('✅ Schools:', schools);
          
//           if (schools.items && schools.items.length > 0) {
//             const school_id = schools.items[0].id;
//             console.log('🔵 Using school_id:', school_id);
            
//             console.log('🔵 Fetching teacher courses...');
//             const coursesResp = await teacherAPI.getTeacherCourses(school_id, currentUser.id);
//             console.log('✅ Courses response:', coursesResp);
            
//             if (Array.isArray(coursesResp)) {
//               teacherCourses = coursesResp;
//             } else if (coursesResp && Array.isArray(coursesResp.items)) {
//               teacherCourses = coursesResp.items;
//             }
            
//             console.log('✅ Teacher courses:', teacherCourses.length);
//           }
//         } catch (err) {
//           console.error('❌ Failed to fetch teacher courses', err);
//         }
        
//         if (teacherCourses.length) {
//           setCourses(teacherCourses);
//         }

//         const studentMap = new Map();
//         for (const c of teacherCourses) {
//           try {
//             const studentsResp = await courseAPI.getCourseStudents(c.id);
//             let courseStudents = [];
//             if (Array.isArray(studentsResp)) {
//               courseStudents = studentsResp;
//             } else if (studentsResp && Array.isArray(studentsResp.items)) {
//               courseStudents = studentsResp.items;
//             }
//             for (const s of courseStudents) {
//               const student = s.student || s;
//               if (student && !studentMap.has(student.id)) {
//                 studentMap.set(student.id, student);
//               }
//             }
//           } catch (err) {
//             console.error('Failed to fetch students for course', c.id, err);
//           }
//         }
//         if (studentMap.size) {
//           setStudents(Array.from(studentMap.values()));
//         }

//         const groupsAcc = [];
//         for (const c of teacherCourses) {
//           try {
//             const groupsResp = await courseAPI.getCourseGroups(c.id);
//             if (Array.isArray(groupsResp)) {
//               groupsAcc.push(...groupsResp);
//             } else if (groupsResp && Array.isArray(groupsResp.items)) {
//               groupsAcc.push(...groupsResp.items);
//             }
//           } catch (err) {
//             console.error('Failed to fetch groups for course', c.id, err);
//           }
//         }
//         if (groupsAcc.length) {
//           setGroups(groupsAcc);
//         }

//         try {
//           const favCoursesResp = await favoriteAPI.getFavoriteCourses();
//           let favCourseIds = [];
//           if (Array.isArray(favCoursesResp)) {
//             favCourseIds = favCoursesResp.map(item => (item.id ? item.id : item));
//           } else if (favCoursesResp && Array.isArray(favCoursesResp.items)) {
//             favCourseIds = favCoursesResp.items.map(item => (item.id ? item.id : item));
//           }
//           if (favCourseIds.length) {
//             setCourses(prev => prev.map(c => ({
//               ...c,
//               favourites: favCourseIds.includes(c.id) || c.favourites,
//             })));
//           }
//         } catch (err) {
//           console.error('Failed to fetch favourite courses', err);
//         }

//         try {
//           const favGroupsResp = await favoriteAPI.getFavoriteGroups();
//           let favGroupIds = [];
//           if (Array.isArray(favGroupsResp)) {
//             favGroupIds = favGroupsResp.map(item => (item.id ? item.id : item));
//           } else if (favGroupsResp && Array.isArray(favGroupsResp.items)) {
//             favGroupIds = favGroupsResp.items.map(item => (item.id ? item.id : item));
//           }
//           if (favGroupIds.length) {
//             setGroups(prev => prev.map(g => ({
//               ...g,
//               favourites: favGroupIds.includes(g.id) || g.favourites,
//             })));
//           }
//         } catch (err) {
//           console.error('Failed to fetch favourite groups', err);
//         }

//         try {
//           const notifResp = await notificationAPI.getNotifications();
//           if (Array.isArray(notifResp)) {
//             setNotifications(notifResp);
//           } else if (notifResp && Array.isArray(notifResp.items)) {
//             setNotifications(notifResp.items);
//           }
//         } catch (err) {
//           console.error('Failed to fetch notifications', err);
//         }
//       } catch (err) {
//         console.error('❌ Error fetching teacher data', err);
//       }
//     };
//     fetchData();
//   }, []);

//   const getCourseById = (id) => courses.find(c => c.id === id);
//   const getStudentById = (id) => students.find(s => s.id === id);
//   const getGroupById = (id) => groups.find(g => g.id === id);

//   const updateCourse = async (id, updates) => {
//     if (Object.prototype.hasOwnProperty.call(updates, 'favourites')) {
//       try {
//         await favoriteAPI.toggleFavorite('course', id);
//       } catch (err) {
//         console.error('Failed to toggle favourite for course', id, err);
//       }
//     }
//     setCourses(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
//   };

//   const updateStudent = async (id, updates) => {
//     if (Object.prototype.hasOwnProperty.call(updates, 'favourites')) {
//       try {
//         await favoriteAPI.toggleFavorite('student', id);
//       } catch (err) {
//         console.error('Failed to toggle favourite for student', id, err);
//       }
//     }
//     setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
//   };

//   const updateGroup = async (id, updates) => {
//     if (Object.prototype.hasOwnProperty.call(updates, 'favourites')) {
//       try {
//         await favoriteAPI.toggleFavorite('group', id);
//       } catch (err) {
//         console.error('Failed to toggle favourite for group', id, err);
//       }
//     }
//     setGroups(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
//   };

//   const updateNotification = async (id, updates) => {
//     if (Object.prototype.hasOwnProperty.call(updates, 'read')) {
//       try {
//         await notificationAPI.markAsRead(id);
//       } catch (err) {
//         console.error('Failed to mark notification as read', id, err);
//       }
//     }
//     if (updates.deleted) {
//       try {
//         await notificationAPI.deleteNotification(id);
//       } catch (err) {
//         console.error('Failed to delete notification', id, err);
//       }
//       setNotifications(prev => prev.filter(n => n.id !== id));
//       return;
//     }
//     setNotifications(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
//   };

//   const addGroup = async (group) => {
//     try {
//       const { courseId, name, priority } = group;
//       const result = await courseAPI.createCourseGroup(courseId, { name, priority });
//       const newId = result && result.id ? result.id : uuid();
//       setGroups(prev => [...prev, { ...group, id: newId }]);
//     } catch (err) {
//       console.error('Failed to create group via API', err);
//       setGroups(prev => [...prev, { ...group, id: uuid() }]);
//     }
//   };

//   const addLesson = async (courseId, weekIndex, lesson) => {
//     const payload = {
//       name: lesson.title || lesson.name || '',
//       content: lesson.content || '',
//       is_attendable: lesson.is_attendable || '',
//       parent_id: lesson.parent_id || '',
//       point: lesson.point || '',
//       priority: lesson.priority || '',
//       type_id: lesson.type_id || '',
//     };
//     let newLessonId;
//     try {
//       const res = await courseAPI.createCourseLesson(courseId, payload);
//       newLessonId = res && res.id ? res.id : uuid();
//     } catch (err) {
//       console.error('Failed to create lesson via API', err);
//       newLessonId = uuid();
//     }
//     setCourses(prev => prev.map(c => {
//       if (c.id === courseId) {
//         const newWeeks = [...c.weeks];
//         newWeeks[weekIndex].lessons.push({ ...lesson, id: newLessonId });
//         return { ...c, weeks: newWeeks };
//       }
//       return c;
//     }));
//   };

//   const deleteLesson = async (courseId, weekIndex, lessonIndex) => {
//     let lessonId;
//     setCourses(prev => prev.map(c => {
//       if (c.id === courseId) {
//         const newWeeks = [...c.weeks];
//         const removed = newWeeks[weekIndex].lessons.splice(lessonIndex, 1);
//         if (removed && removed[0]) lessonId = removed[0].id;
//         return { ...c, weeks: newWeeks };
//       }
//       return c;
//     }));
//     if (lessonId) {
//       try {
//         await lessonAPI.deleteLesson(lessonId);
//       } catch (err) {
//         console.error('Failed to delete lesson via API', err);
//       }
//     }
//   };

//   const updateLesson = async (courseId, weekIndex, lessonIndex, updates) => {
//     let lessonId;
//     setCourses(prev => prev.map(c => {
//       if (c.id === courseId) {
//         const weeksCopy = c.weeks.map((week, wIdx) => {
//           if (wIdx !== weekIndex) return week;
//           const lessons = week.lessons.map((lesson, lIdx) => {
//             if (lIdx !== lessonIndex) return lesson;
//             lessonId = lesson.id;
//             return { ...lesson, ...updates };
//           });
//           return { ...week, lessons };
//         });
//         return { ...c, weeks: weeksCopy };
//       }
//       return c;
//     }));
//     if (lessonId) {
//       try {
//         await lessonAPI.updateLesson(lessonId, updates);
//       } catch (err) {
//         console.error('Failed to update lesson via API', err);
//       }
//     }
//   };

//   const updateStudentGrade = (studentId, courseId, grade) => {
//     setStudents(prev => prev.map(s => {
//       if (s.id !== studentId) return s;
//       return {
//         ...s,
//         grades: {
//           ...s.grades,
//           [courseId]: grade
//         }
//       };
//     }));
//   };

//   const updateStudentAttendance = (studentId, courseId, attended, total) => {
//     setStudents(prev => prev.map(s => {
//       if (s.id !== studentId) return s;
//       return {
//         ...s,
//         attendance: {
//           ...s.attendance,
//           [courseId]: { attended, total }
//         }
//       };
//     }));
//   };

//   const updateGroupMembers = (groupId, members) => {
//     setGroups(prev => prev.map(g => g.id === groupId ? { ...g, members } : g));
//   };

//   const updateGroupGrades = (groupId, grades) => {
//     setGroups(prev => prev.map(g => g.id === groupId ? { ...g, grades } : g));
//   };

//   useEffect(() => {
//     const data = {
//       profile,
//       courses,
//       students,
//       groups,
//       notifications
//     };
//     localStorage.setItem('teacherData', JSON.stringify(data));
//   }, [profile, courses, students, groups, notifications]);

//   useEffect(() => {
//     const saved = localStorage.getItem('teacherData');
//     if (saved) {
//       try {
//         const data = JSON.parse(saved);
//         if (data.profile) setProfile(data.profile);
//         if (data.courses) setCourses(data.courses);
//         if (data.students) setStudents(data.students);
//         if (data.groups) setGroups(data.groups);
//         if (data.notifications) setNotifications(data.notifications);
//       } catch (e) {
//         console.error('Failed to load data:', e);
//       }
//     }
//   }, []);

//   const value = {
//     profile,
//     setProfile,
//     courses,
//     setCourses,
//     students,
//     setStudents,
//     groups,
//     setGroups,
//     notifications,
//     setNotifications,
//     getCourseById,
//     getStudentById,
//     getGroupById,
//     updateCourse,
//     updateStudent,
//     updateGroup,
//     updateNotification,
//     addGroup,
//     addLesson,
//     deleteLesson,
//     updateLesson,
//     updateStudentGrade,
//     updateStudentAttendance,
//     updateGroupMembers,
//     updateGroupGrades
//   };

//   return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
// };