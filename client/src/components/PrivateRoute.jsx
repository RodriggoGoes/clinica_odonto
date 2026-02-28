import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const PrivateRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  
  console.log('PrivateRoute - Token:', token ? token.substring(0, 20) + '...' : 'null', 'AllowedRoles:', allowedRoles);

  if (!token) {
    console.log('Redirecionando para login: token não encontrado');
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    console.log('Token decodificado:', decoded);
    
    const userRole = decoded.role?.toLowerCase();
    console.log('Role do usuário:', userRole);
    
    // Verifica se a role do usuário está na lista de roles permitidas
    if (allowedRoles.includes(userRole)) {
      console.log('Acesso permitido');
      return children;
    } else {
      console.log(`Redirecionando para /: acesso negado para role ${userRole}`);
      return <Navigate to="/" replace />;
    }
  } catch (err) {
    console.error('Erro ao decodificar token:', err);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    return <Navigate to="/login" replace />;
  }
};

export default PrivateRoute;