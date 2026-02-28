import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = ({ isAuthenticated, onLogout, role }) => {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    navigate('/'); // Redireciona para a tela inicial com os menus
  };

  const handleLogoutClick = () => {
    onLogout(); // Chama a função de logout passada como prop
    navigate('/login');
  };

  return (
    <header className="Header">
      <h1>Clínica Odontológica</h1>
      {isAuthenticated && (
        <div className="header-buttons">
          <button onClick={handleHomeClick}>Home</button>
          <button onClick={handleLogoutClick}>Sair</button>
        </div>
      )}
    </header>
  );
};

export default Header;