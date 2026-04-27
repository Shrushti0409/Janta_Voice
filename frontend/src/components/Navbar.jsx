import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Home, LogOut, User as UserIcon, ShieldAlert, Globe, LayoutDashboard, MessageCircle, Phone, KeyRound } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  const { t, i18n } = useTranslation();
  const toggleLanguage = () => {
      i18n.changeLanguage(i18n.language === 'en' ? 'mr' : 'en');
  };

  return (
    <nav style={{ 
        background: 'var(--color-surface)', 
        padding: '16px 32px',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--color-primary-dark)' }}>
        <Home size={24} />
        <span>Janta Voice</span>
      </Link>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <button onClick={toggleLanguage} className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.85rem' }}>
          <Globe size={16} /> {i18n.language.toUpperCase()}
        </button>
        <Link to="/feedback" className="btn btn-outline" style={{ border: 'none', padding: '6px 12px' }}>
          <MessageCircle size={18} /> Feedback
        </Link>
        <Link to="/helpline" className="btn btn-outline" style={{ border: 'none', padding: '6px 12px' }}>
          <Phone size={18} /> Helpline
        </Link>
        {user ? (
          <>
            <Link to="/dashboard" className="btn btn-outline" style={{ border: 'none' }}>
              <LayoutDashboard size={18} /> {t('Dashboard')}
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn-outline">
                <ShieldAlert size={18} /> {t('Admin Panel')}
              </Link>
            )}
            <Link to="/change-password" className="btn btn-outline" style={{ border: 'none', padding: '6px 12px' }}>
                <KeyRound size={18} /> Change Password
            </Link>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                <UserIcon size={18} color="var(--color-primary)" />
                {user.name}
            </span>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '8px 16px' }}>
              <LogOut size={16} /> {t('Logout')}
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
