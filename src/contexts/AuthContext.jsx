import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('accessToken');
    const savedRole = localStorage.getItem('userRole');
    const savedName = localStorage.getItem('userName');
    const savedEmail = localStorage.getItem('userEmail');
    const savedUnitId = localStorage.getItem('userUnitId');
    const savedAdminUnitIds = JSON.parse(localStorage.getItem('adminUnitIds') || '[]');
    const savedAdminUnits = JSON.parse(localStorage.getItem('adminUnits') || '[]');

    if (savedToken && savedRole) {
      return { token: savedToken, role: savedRole, nome: savedName, email: savedEmail, unit_id: savedUnitId, adminUnitIds: savedAdminUnitIds, adminUnits: savedAdminUnits };
    }
    return null;
  });

  const login = (userData) => {
    localStorage.setItem('accessToken', userData.token);
    localStorage.setItem('userRole', userData.role);
    localStorage.setItem('userName', userData.nome);
    localStorage.setItem('userEmail', userData.email);
    if (userData.unit_id) localStorage.setItem('userUnitId', userData.unit_id);
    if (userData.adminUnitIds?.length) localStorage.setItem('adminUnitIds', JSON.stringify(userData.adminUnitIds));
    if (userData.adminUnits?.length) localStorage.setItem('adminUnits', JSON.stringify(userData.adminUnits));
    setUser({
      token: userData.token,
      role: userData.role,
      nome: userData.nome,
      email: userData.email,
      unit_id: userData.unit_id || null,
      adminUnitIds: userData.adminUnitIds || [],
      adminUnits: userData.adminUnits || [],
    });
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userUnitId');
    localStorage.removeItem('adminUnitIds');
    localStorage.removeItem('adminUnits');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, login, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
