import React, { useState, useEffect } from 'react';
import { Route, Routes, Link, useNavigate, useLocation, Navigate, NavLink } from 'react-router-dom';
import PacienteForm from './components/PacienteForm';
import AgendamentoForm from './components/AgendamentoForm';
import AgendamentoList from './components/AgendamentoList';
import AtendimentoForm from './components/AtendimentoForm';
import ProntuarioPaciente from './components/ProntuarioPaciente';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import PrivateRoute from './components/PrivateRoute';
import FinanceiroPage from './components/financeiro/FinanceiroPage';
import './styles/global.css';

// Componente de Logout
const LogoutButton = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    navigate('/login');
    window.dispatchEvent(new Event('storage'));
  };
  return (
    <button onClick={handleLogout} className="nav-button logout-button">
      Sair
    </button>
  );
};

// Links por role - ATUALIZADO
const getNavLinks = (role) => {
  const links = [];
  

  // TODOS PODEM ACESSAR AGENDAMENTOS
  if (role === 'recepcionista' || role === 'dentista' || role === 'psicologa' || role === 'admin') {
    links.push({ to: '/agendar-consulta', label: 'Agendar Consulta' });
    links.push({ to: '/listar-agendamentos', label: 'Listar Agendamentos' });
  }

  // Cadastro de paciente - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM
  if (role === 'recepcionista' || role === 'dentista' || role === 'psicologa' || role === 'admin') {
    links.push({ to: '/cadastrar-paciente', label: 'Cadastrar Paciente' });
  }

  // Prontuário - dentistas, psicólogas e admin
  if (role === 'dentista' || role === 'psicologa' || role === 'admin') {
    links.push({ to: '/prontuario-paciente', label: 'Prontuário' });
  }

  // Admin panel - só admin
  if (role === 'admin') {
    links.push({ to: '/admin-panel', label: 'Gerenciar Usuários' });
  }

  <NavLink to="/financeiro">
  <span>💰</span> Financeiro
</NavLink>

  return links;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role')?.toLowerCase() || null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem('token');
      const storedRole = localStorage.getItem('role')?.toLowerCase();

      setIsAuthenticated(!!token);
      setRole(storedRole);

      if (!token && location.pathname !== '/login') {
        navigate('/login');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();

    return () => window.removeEventListener('storage', handleStorageChange);
  }, [location.pathname, navigate]);

  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  const navLinks = role ? getNavLinks(role) : [];

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>🦷 Clínica Odontológica</h1>
          <nav className="main-nav">
            {isAuthenticated ? (
              <>
                {navLinks.map((link) => (
                  <Link key={link.to} to={link.to}>
                    <button className="nav-button">{link.label}</button>
                  </Link>
                ))}
                <LogoutButton />
              </>
            ) : (
              location.pathname !== '/login' && (
                <Link to="/login">
                  <button className="nav-button">Login</button>
                </Link>
              )
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route
            path="/login"
            element={<Login setIsAuthenticated={setIsAuthenticated} setRole={setRole} />}
          />
          
          {/* ROTA DE AGENDAMENTO */}
          <Route
            path="/agendar-consulta"
            element={
              <PrivateRoute allowedRoles={['recepcionista', 'dentista', 'psicologa', 'admin']}>
                <AgendamentoForm />
              </PrivateRoute>
            }
          />
          
          {/* LISTA DE AGENDAMENTOS */}
          <Route
            path="/listar-agendamentos"
            element={
              <PrivateRoute allowedRoles={['recepcionista', 'dentista', 'psicologa', 'admin']}>
                <AgendamentoList />
              </PrivateRoute>
            }
          />
          
          {/* CADASTRO DE PACIENTE - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM */}
          <Route
            path="/cadastrar-paciente"
            element={
              <PrivateRoute allowedRoles={['recepcionista', 'dentista', 'psicologa', 'admin']}>
                <PacienteForm />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/atender-paciente/:id"
            element={
              <PrivateRoute allowedRoles={['dentista', 'psicologa', 'admin']}>
                <AtendimentoForm />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/prontuario-paciente"
            element={
              <PrivateRoute allowedRoles={['dentista', 'psicologa', 'admin']}>
                <ProntuarioPaciente />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin-panel"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminPanel />
              </PrivateRoute>
            }
          />
          <Route path="/financeiro" element={<FinanceiroPage />} />
          <Route path="/" element={
            <div className="card">
              <h2>Bem-vindo à Clínica Odontológica</h2>
              <p>Selecione uma opção no menu acima para começar.</p>
            </div>
          } />
          
          <Route path="*" element={
            <div className="card">
              <h2>404 - Página não encontrada</h2>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;