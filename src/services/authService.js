import { api } from './api';

export const authService = {
  login: async (email, senha) => {
    // ==========================================
    // MOCK TEMPORÁRIO PARA DESENVOLVIMENTO
    // ==========================================
    
    // Simula um tempo de carregamento de 1 segundo para vermos o botão "Entrando..."
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Se o email for o de teste, liberamos o acesso como ADMIN
    if (email === 'admin@senai.br') {
      const mockUser = {
        token: 'token-falso-temporario-123456789',
        role: 'admin',
        nome: 'Administrador SENAI'
      };

      // Salva os dados no localStorage igual a API real faria
      localStorage.setItem('token', mockUser.token);
      localStorage.setItem('userRole', mockUser.role);
      
      return mockUser;
    }

    // Se digitar qualquer outra coisa, simula o erro da API
    throw { 
      response: { 
        data: { 
          message: 'E-mail não autorizado. Use admin@senai.br para testar.' 
        } 
      } 
    };

    // ==========================================
    // CÓDIGO REAL DA API (Deixado comentado para o futuro)
    // ==========================================
    /*
    const response = await api.post('/login', { email, senha });
    
    if (response.data && response.data.token) {
      localStorage.setItem('token', response.data.token);
      if (response.data.role) {
         localStorage.setItem('userRole', response.data.role);
      }
    }
    return response.data;
    */
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  }
};