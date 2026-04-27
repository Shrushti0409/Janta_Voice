import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LogIn, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminId, setAdminId] = useState('');
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, getDashboardRoute } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const loginData = { email, password };
      if (adminId) loginData.adminId = adminId;
      const res = await axios.post('/api/auth/login', loginData);
      login(res.data);
      navigate(getDashboardRoute(res.data.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '40px auto' }} className="animate-fade-in">
      <div className="card">
        <div className="text-center mb-4">
            <LogIn size={40} color="var(--color-primary)" />
            <h2 style={{ marginTop: '10px' }}>Welcome Back</h2>
            <p className="text-muted">Sign in to your Janta Voice account</p>
        </div>

        {error && <div className="card" style={{ background: '#fee2e2', color: '#dc2626', padding: '10px', marginBottom: '20px', border: '1px solid #f87171' }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@village.com"
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                className="form-control" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', 
                  right: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={18} className="text-muted" /> : <Eye size={18} className="text-muted" />}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '-12px', marginBottom: '16px' }}>
              <Link
                  to="/forgot-password"
                  style={{ fontSize: '0.85rem', color: 'var(--color-primary)', textDecoration: 'none' }}
              >
                  Forgot Password?
              </Link>
          </div>

          <div className="form-group">
            <label>Admin ID (for admins only)</label>
            <input 
              type="text" 
              className="form-control" 
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="Enter admin ID if applicable"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Sign In
          </button>
        </form>

        <p className="text-center mt-4 text-muted">
          Don't have an account? <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
