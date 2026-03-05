import axios from 'axios';

// Cria a instância do Axios com a URL base da sua API
export const api = axios.create({
  baseURL: 'https://sua-api.com.br/api', // Substitua pela URL real da API do projeto
});

// Critério: Interceptor Axios para enviar token nas requests
api.interceptors.request.use(
  (config) => {
    // Busca o token armazenado no localStorage
    const token = localStorage.getItem('token');
    
    // Se existir, injeta no header de Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);