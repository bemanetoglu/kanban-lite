import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h1>Kanban Lite</h1>
      {user && (
        <div className="user-info">
          <span>Hoş geldiniz, {user.name}</span>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Çıkış Yap
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
