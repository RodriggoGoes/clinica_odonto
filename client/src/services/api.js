import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
  timeout: 10000, // timeout de 10 segundos para evitar travamentos
});

// Interceptor de request: adiciona token se existir
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de response: trata erros globais (401, 403, etc.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    // 401: token inválido/expirado → logout automático
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.warn('Token expirado ou inválido → logout automático');
      localStorage.removeItem('token');
      localStorage.removeItem('user'); // ou 'role', dependendo do que você armazena
      window.location.href = '/login?expired=true'; // redireciona com query para mostrar mensagem
      return Promise.reject(error);
    }

    // 403: acesso negado (role insuficiente)
    if (error.response?.status === 403) {
      console.warn('Acesso negado: permissão insuficiente');
      // Opcional: mostrar toast ou alert no frontend
      // ex.: toast.error('Você não tem permissão para esta ação');
    }

    // Outros erros (ex.: 500, network error)
    if (error.response) {
      console.error('Erro na API:', error.response.status, error.response.data?.message || error.message);
    } else if (error.request) {
      console.error('Sem resposta do servidor:', error.request);
    } else {
      console.error('Erro ao configurar request:', error.message);
    }

    return Promise.reject(error);
  }
);

export default api;