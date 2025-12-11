export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
  SCHOOL_ADMIN: 'schooladmin',
  SCHOOL_TEACHER: 'schoolteacher',
  SCHOOL_STUDENT: 'schoolstudent'
};

export const hasRole = (user, requiredRole) => {
  if (!user || !user.role) return false;
  return user.role.toLowerCase().includes(requiredRole.toLowerCase());
};

export const canAccess = (user, route) => {
  if (!user) return false;
  
  const userRole = user.role?.toLowerCase() || '';
  
  // Route-ыг энгийн хэлбэрт оруулж шалгах
  const normalizedRoute = route.replace(/\/\d+/g, '/:id');
  
  switch(normalizedRoute) {
    case '/team3/courses/:id/grade':
    case '/team3/grade':
      return userRole.includes('student') || userRole.includes('teacher') || userRole.includes('admin');
    
    case '/team3/course/:id/attendances':
    case '/team3/course/:id/attendances/:id':
    case '/team3/course/:id/attendances/:id/requests':
      return userRole.includes('teacher') || userRole.includes('admin');
    
    case '/team3/leave-request':
      return userRole.includes('student');
    
    default:
      return true; // Бусад хуудсуудыг зөвшөөрөх
  }
};