import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const PrivateRoute = ({ children }) => {
  const { user, loading, canAccess } = useAuth();
  const currentPath = window.location.pathname;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/team1" replace />;
  }

  if (!canAccess(currentPath)) {
    return (
      <div className="container mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Хандах эрхгүй!</strong>
          <p>Та энэ хуудсыг харах эрхгүй байна.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;