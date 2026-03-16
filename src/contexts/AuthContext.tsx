import React, { createContext, useState, useContext } from 'react';
import type { AuthUser, AuthContextValue, AdminUnit } from '../types';

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedToken = localStorage.getItem('accessToken');
    const savedRole = localStorage.getItem('userRole');
    const savedName = localStorage.getItem('userName');
    const savedEmail = localStorage.getItem('userEmail');
    const savedUnitId = localStorage.getItem('userUnitId');
    const savedAdminUnitIds: string[] = JSON.parse(localStorage.getItem('adminUnitIds') ?? '[]');
    const savedAdminUnits: AdminUnit[] = JSON.parse(localStorage.getItem('adminUnits') ?? '[]');

    if (savedToken && savedRole) {
      return {
        token: savedToken,
        role: savedRole as AuthUser['role'],
        nome: savedName,
        email: savedEmail,
        unit_id: savedUnitId,
        adminUnitIds: savedAdminUnitIds,
        adminUnits: savedAdminUnits,
      };
    }
    return null;
  });

  const login = (userData: AuthUser): void => {
    localStorage.setItem('accessToken', userData.token);
    localStorage.setItem('userRole', userData.role);
    if (userData.nome) localStorage.setItem('userName', userData.nome);
    if (userData.email) localStorage.setItem('userEmail', userData.email);
    if (userData.unit_id) localStorage.setItem('userUnitId', userData.unit_id);
    if (userData.adminUnitIds?.length) localStorage.setItem('adminUnitIds', JSON.stringify(userData.adminUnitIds));
    if (userData.adminUnits?.length) localStorage.setItem('adminUnits', JSON.stringify(userData.adminUnits));
    setUser({
      token: userData.token,
      role: userData.role,
      nome: userData.nome,
      email: userData.email,
      unit_id: userData.unit_id ?? null,
      adminUnitIds: userData.adminUnitIds ?? [],
      adminUnits: userData.adminUnits ?? [],
    });
  };

  const logout = (): void => {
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

export const useAuth = (): AuthContextValue => useContext(AuthContext);