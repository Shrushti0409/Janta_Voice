import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', mobile: '', village: 'Anandgram', ward: 'Ward 1', role: 'citizen', adminId: ''
  });
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/register', formData);
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '40px auto' }} className="animate-fade-in">
      <div className="card">
        <div className="text-center mb-4">
            <UserPlus size={40} color="var(--color-primary)" />
            <h2 style={{ marginTop: '10px' }}>Join Janta Voice</h2>
            <p className="text-muted">Register to submit and track your complaints</p>
        </div>

        {error && <div className="card" style={{ background: '#fee2e2', color: '#dc2626', padding: '10px', marginBottom: '20px' }}>{error}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" className="form-control" onChange={handleChange} required />
          </div>

          <div style={{ display: 'flex', gap: '15px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Email Address</label>
              <input type="email" name="email" className="form-control" onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Mobile Number</label>
              <input type="text" name="mobile" className="form-control" onChange={handleChange} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Village</label>
              <select name="village" className="form-control" onChange={handleChange}>
                  <option value="Anandgram">Anandgram</option>
                  <option value="Shivpur">Shivpur</option>
                  <option value="Rampur">Rampur</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Ward / Area</label>
              <select name="ward" className="form-control" onChange={handleChange}>
                  <option value="Ward 1">Ward 1</option>
                  <option value="Ward 2">Ward 2</option>
                  <option value="Ward 3">Ward 3</option>
                  <option value="Ward 4">Ward 4</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Role</label>
            <select name="role" className="form-control" onChange={handleChange} value={formData.role}>
                <option value="citizen">Citizen</option>
                <option value="admin">Admin</option>
            </select>
          </div>

          {formData.role === 'admin' && (
            <div className="form-group">
              <label>Admin ID</label>
              <input type="text" name="adminId" className="form-control" onChange={handleChange} required />
            </div>
          )}
          
          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                name="password" 
                className="form-control" 
                onChange={handleChange} 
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

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Create Account
          </button>
        </form>

        <p className="text-center mt-4 text-muted">
          Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
