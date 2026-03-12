export const authService = {
  login: async (email, password) => {
    try {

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

      const payload = JSON.parse(atob(data.accessToken.split('.')[1]));

      const roleMap = {
        'SUPERADMIN': 'superadmin',
        'ADMIN': 'admin',
        'EMPLOYEE': 'aluno',
        'STUDENT': 'aluno',
        'TEMPORARY': 'aluno',
      };

      const role = roleMap[payload.role] || 'aluno';

      return {
        token: data.accessToken,
        role: role,
        nome: payload.name,    
        email: payload.email,  
        id: payload.id         
      };

    } catch (error) {
      throw error;
    }
  }
};