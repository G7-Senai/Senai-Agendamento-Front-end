import { api } from './api';

export const authService = {
  login: async (email, senha) => {
    // Simula carregamento
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Lógica de Mock para diferentes Roles
    let role = '';
    let nome = '';

    if (email === 'super@senai.br') {
      role = 'SUPERADMIN';
      nome = 'Super Visor';
    } else if (email === 'admin@senai.br') {
      role = 'ADMIN';
      nome = 'Admin Local';
    } else if (email === 'aluno@senai.br') {
      role = 'USER';
      nome = 'Matheus Aluno';
    }

    if (role) {
      const mockUser = {
        token: 'token-falso-123',
        role: role,
        nome: nome
      };

      // Salva no localStorage para persistência do Contexto
      localStorage.setItem('token', mockUser.token);
      localStorage.setItem('userRole', mockUser.role);
      
      return mockUser;
    }

    // Erro para qualquer outro e-mail
    throw { 
      response: { 
        data: { 
          message: 'E-mail não autorizado. Use admin@, super@ ou aluno@senai.br' 
        } 
      } 
    };
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  }
};