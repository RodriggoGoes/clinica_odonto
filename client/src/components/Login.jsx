import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Login.css';

const Login = ({ setIsAuthenticated, setRole }) => {
  const [formData, setFormData] = useState({ email: '', senha: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // limpa erro ao digitar
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/usuarios/login', formData);
      const { token, usuario } = response.data;

      console.log('Login bem-sucedido:', usuario);

      localStorage.setItem('token', token);
      localStorage.setItem('role', usuario.role.toLowerCase());
      localStorage.setItem('user', JSON.stringify(usuario)); // salva dados completos (opcional)

      if (setIsAuthenticated) setIsAuthenticated(true);
      if (setRole) setRole(usuario.role.toLowerCase());

      // Redireciona conforme role
      const role = usuario.role.toLowerCase();
      if (role === 'admin') {
        navigate('/admin-panel');
      } else if (role === 'recepcionista') {
        navigate('/cadastrar-paciente');
      } else if (role === 'dentista' || role === 'psicologa') {
        navigate('/listar-agendamentos');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Erro ao fazer login:', err.response?.data || err.message);
      const msg = err.response?.data?.message || 'Credenciais inválidas ou erro no servidor.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login - Clínica Odontológica</h2>
        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Digite seu email"
              value={formData.email}
              onChange={handleChange}
              required
              autoFocus
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              name="senha"
              placeholder="Digite sua senha"
              value={formData.senha}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <button type="submit" disabled={loading} className={loading ? 'loading' : ''}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {/* Opcional: link para recuperação de senha ou cadastro */}
        <p className="forgot-password">
          Esqueceu a senha? <Link to="/recuperar-senha">Clique aqui</Link> (em breve)
        </p>
      </div>
    </div>
  );
};

export default Login;