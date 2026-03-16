export const authService = {
  login: async (email, password) => {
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

    const data = await response.json();

    // Decodifica JWT com suporte a UTF-8 (acentos em nomes de unidades)
    const base64 = data.accessToken.split('.')[1];
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));

    const roleMap = {
      'SUPERADMIN': 'superadmin',
      'ADMIN': 'admin',
      'EMPLOYEE': 'aluno',
      'STUDENT': 'aluno',
      'TEMPORARY': 'aluno',
    };

    const role = roleMap[payload.role] || 'aluno';

    const adminUnitIds = payload.adminUnitIds || [];
    const adminUnits = payload.adminUnits || [];

    return {
      token: data.accessToken,
      role: role,
      nome: payload.name,
      email: payload.email,
      id: payload.id,
      unit_id: payload.unit_id || adminUnitIds[0] || null,
      adminUnitIds,
      adminUnits,
    };
  }
};
