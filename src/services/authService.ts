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

export const authService = {
  login: async (email: string, password: string): Promise<AuthUser> => {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Credenciais inválidas');
    }

    const data: LoginApiResponse = await response.json();

    // Decodifica JWT com suporte a UTF-8 (acentos em nomes de unidades)
    // Converte base64url → base64 padrão (atob não aceita base64url)
    const base64url = data.accessToken.split('.')[1];
    const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload: JwtPayload = JSON.parse(new TextDecoder().decode(bytes));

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
      token: data.accessToken,
      role,
      nome: payload.name,
      email: payload.email,
      unit_id: payload.unit_id ?? adminUnitIds[0] ?? null,
      adminUnitIds,
      adminUnits,
    };
  },
};