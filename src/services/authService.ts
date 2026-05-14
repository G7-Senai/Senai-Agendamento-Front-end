import type { AuthUser, UserRole } from '../types';

interface JwtPayload {
  role: string;
  name: string;
  email: string;
  id: string;
  unit_id?: string;
  adminUnitIds?: string[];
  adminUnits?: { id: string; name?: string; nome?: string }[];
}

interface LoginApiResponse {
  accessToken: string;
}

export interface SignUpData {
  name: string;
  email: string;
  identifier: string;
  password: string;
  confirmPassword: string;
  main_unit_id: string;
}

export interface PublicUnit {
  id: string;
  name: string;
}

function decodeJwt(token: string): JwtPayload {
  const base64url = token.split('.')[1];
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function buildAuthUser(token: string, payload: JwtPayload): AuthUser {
  const roleMap: Record<string, UserRole> = {
    SUPERADMIN: 'superadmin',
    ADMIN: 'admin',
    EMPLOYEE: 'aluno',
    STUDENT: 'aluno',
    TEMPORARY: 'aluno',
  };

  const role: UserRole = roleMap[payload.role] ?? 'aluno';
  const adminUnitIds = payload.adminUnitIds ?? [];
  const adminUnits = payload.adminUnits ?? [];

  return {
    id: payload.id,
    token,
    role,
    nome: payload.name,
    email: payload.email,
    unit_id: payload.unit_id ?? adminUnitIds[0] ?? null,
    adminUnitIds,
    adminUnits,
  };
}

export const authService = {
  login: async (email: string, password: string): Promise<AuthUser> => {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.message || 'Credenciais inválidas');
    }

    const data: LoginApiResponse = await response.json();
    const payload = decodeJwt(data.accessToken);
    return buildAuthUser(data.accessToken, payload);
  },

  signUp: async (data: SignUpData): Promise<{ message: string }> => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Erro ao criar conta');
    }

    return response.json();
  },

  verifyCode: async (email: string, code: string): Promise<AuthUser> => {
    const response = await fetch('/api/auth/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Código inválido');
    }

    const data: LoginApiResponse = await response.json();
    const payload = decodeJwt(data.accessToken);
    return buildAuthUser(data.accessToken, payload);
  },

  resendCode: async (email: string): Promise<{ message: string }> => {
    const response = await fetch('/api/auth/resend-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Erro ao reenviar código');
    }

    return response.json();
  },

  fetchPublicUnits: async (): Promise<PublicUnit[]> => {
    const response = await fetch('/api/units/public');

    if (!response.ok) {
      throw new Error('Erro ao carregar unidades');
    }

    return response.json();
  },
};
