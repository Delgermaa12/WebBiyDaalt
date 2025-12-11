import { useContext } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { canAccess } from '../utils/roleUtils';

export const useAuth = () => {
  const { user, loading } = useContext(UserContext);
  
  return {
    user,
    loading,
    isAuthenticated: !!user,
    canAccess: (route) => canAccess(user, route),
    isStudent: () => user?.role?.toLowerCase().includes('student'),
    isTeacher: () => user?.role?.toLowerCase().includes('teacher'),
    isAdmin: () => user?.role?.toLowerCase().includes('admin')
  };
};