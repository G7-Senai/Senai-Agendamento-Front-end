import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('accessToken');
    const savedRole = localStorage.getItem('userRole');
    const savedName = localStorage.getItem('userName');
    const savedEmail = localStorage.getItem('userEmail');
    const savedUnitId = localStorage.getItem('userUnitId');

    if (savedToken && savedRole) {
      return { token: savedToken, role: savedRole, nome: savedName, email: savedEmail, unit_id: savedUnitId };
    }
    return null;
  });

  const login = (userData) => {
    localStorage.setItem('accessToken', userData.token);
    localStorage.setItem('userRole', userData.role);
    localStorage.setItem('userName', userData.nome);
    localStorage.setItem('userEmail', userData.email);
    if (userData.unit_id) localStorage.setItem('userUnitId', userData.unit_id);
    setUser({
      token: userData.token,
      role: userData.role,
      nome: userData.nome,
      email: userData.email,
      unit_id: userData.unit_id || null
    });
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userUnitId');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, login, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
