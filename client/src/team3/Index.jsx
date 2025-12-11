import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute';
import CourseGrade from './pages/CourseGrade';
import MyGrades from './pages/MyGrades';
import CourseAttendances from './pages/CourseAttendances';
import LessonAttendance from './pages/LessonAttendance';
import AttendanceRequests from './pages/AttendanceRequests';
import AttendanceRequestForm from './pages/AttendanceRequestForm';

const Team3 = () => {
  return (
    <Routes>
      {/* 1. Хичээлийн журнал хуудас - Бүх хэрэглэгч */}
      <Route 
        path="courses/:courseId/grade" 
        element={
          <PrivateRoute>
            <CourseGrade />
          </PrivateRoute>
        } 
      />
      
      {/* 2. Өөрийн дүнгийн хуудас - Бүх хэрэглэгч */}
      <Route 
        path="grade" 
        element={
          <PrivateRoute>
            <MyGrades />
          </PrivateRoute>
        } 
      />
      
      {/* 3. Хичээлийн ирцийн удирдлага - Багш, Админ */}
      <Route 
        path="course/:courseId/attendances" 
        element={
          <PrivateRoute>
            <CourseAttendances />
          </PrivateRoute>
        } 
      />
      
      {/* 4. Сэдвийн ирцийн удирдлага - Багш, Админ */}
      <Route 
        path="course/:courseId/attendances/:lessonId" 
        element={
          <PrivateRoute>
            <LessonAttendance />
          </PrivateRoute>
        } 
      />
      
      {/* 5. Чөлөөний хүсэлтүүд - Багш, Админ */}
      <Route 
        path="course/:courseId/attendances/:lessonId/requests" 
        element={
          <PrivateRoute>
            <AttendanceRequests />
          </PrivateRoute>
        } 
      />
      
      {/* Чөлөөний хүсэлт илгээх - Оюутан */}
      <Route 
        path="leave-request" 
        element={
          <PrivateRoute>
            <AttendanceRequestForm />
          </PrivateRoute>
        } 
      />
      
      {/* Анхны хуудас руу чиглүүлэх */}
      <Route path="*" element={<Navigate to="/team1" replace />} />
    </Routes>
  );
};

export default Team3;