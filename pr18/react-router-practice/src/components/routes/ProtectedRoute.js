import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Пример защищённого маршрута:
// если пользователь не авторизован — перенаправляем на /about (или /login)
const ProtectedRoute = ({ isAuthenticated, children }) => {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/about" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;