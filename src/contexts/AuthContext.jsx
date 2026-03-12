import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('accessToken');
    const savedRole = localStorage.getItem('userRole');

    if (savedToken && savedRole) {
      setUser({ token: savedToken, role: savedRole });
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
  localStorage.setItem('accessToken', userData.token);
  localStorage.setItem('userRole', userData.role);
  localStorage.setItem('userName', userData.nome);   
  localStorage.setItem('userEmail', userData.email); 
  setUser({ 
    token: userData.token, 
    role: userData.role,
    nome: userData.nome,
    email: userData.email
  });
};

useEffect(() => {
  const savedToken = localStorage.getItem('accessToken');
  const savedRole = localStorage.getItem('userRole');
  const savedName = localStorage.getItem('userName');   
  const savedEmail = localStorage.getItem('userEmail'); 

  if (savedToken && savedRole) {
    setUser({ 
      token: savedToken, 
      role: savedRole,
      nome: savedName,
      email: savedEmail
    });
  }
  setLoading(false);
}, []);

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userRole');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);