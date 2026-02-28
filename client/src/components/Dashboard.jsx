import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Prontuário do Paciente', path: '/prontuario-paciente' },
    { name: 'Atender Paciente', path: '/atender-paciente' },
    { name: 'Cadastrar Paciente', path: '/cadastrar-paciente' },
    { name: 'Painel Admin', path: '/admin-panel' }, // Adicione conforme necessário
  ];

  return (
    <div className="Dashboard">
      <h2>Bem-vindo ao Sistema</h2>
      <div className="menu">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="menu-button"
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;