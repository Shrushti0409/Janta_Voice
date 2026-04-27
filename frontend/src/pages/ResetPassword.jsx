import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { KeyRound, Eye, EyeOff, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const getStrength = (pwd) => {
        if (pwd.length === 0) return { level: 0, label: '', color: '#e2e8f0' };
        if (pwd.length < 6) return { level: 1, label: 'Too short', color: '#ef4444' };
        if (pwd.length < 8) return { level: 2, label: 'Weak', color: '#f97316' };
        if (/(?=.*[A-Z])(?=.*[0-9])/.test(pwd)) return { level: 4, label: 'Strong', color: '#10b981' };
        return { level: 3, label: 'Moderate', color: '#f59e0b' };
    };

    const strength = getStrength(formData.password);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await axios.put(`/api/auth/reset-password/${token}`, {
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
                <div className="card" style={{ textAlign: 'center', padding: '48px 40px' }}>
                    <div style={{
                        width: '72px', height: '72px', borderRadius: '50%',
                        background: '#d1fae5', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 24px'
                    }}>
                        <CheckCircle size={36} color="#059669" />
                    </div>
                    <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Password Reset!</h2>
                    <p style={{ color: '#64748b', marginBottom: '8px' }}>
                        Your password has been updated successfully.
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '32px' }}>
                        Redirecting you to login in 3 seconds...
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        Go to Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
            <div className="card" style={{ padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '50%',
                        background: 'var(--color-primary-light)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
                    }}>
                        <KeyRound size={28} color="var(--color-primary)" />
                    </div>
                    <h2 style={{ margin: '0 0 8px' }}>Set New Password</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>
                        Choose a strong password for your account.
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171',
                        padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
                        fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <AlertTriangle size={16} /> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                className="form-control"
                                placeholder="Min. 6 characters"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                autoFocus
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                                {showPassword ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                            </button>
                        </div>

                        {formData.password.length > 0 && (
                            <div style={{ marginTop: '8px' }}>
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} style={{
                                            flex: 1, height: '4px', borderRadius: '2px',
                                            background: i <= strength.level ? strength.color : '#e2e8f0',
                                            transition: 'background 0.3s'
                                        }} />
                                    ))}
                                </div>
                                <p style={{ fontSize: '0.78rem', color: strength.color, margin: 0 }}>
                                    {strength.label}
                                    {strength.level < 4 && strength.level >= 2 && ' — add uppercase + numbers for stronger password'}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            Confirm New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showConfirm ? 'text' : 'password'}
                                name="confirmPassword"
                                className="form-control"
                                placeholder="Re-enter your new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                                {showConfirm ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                            </button>
                        </div>
                        {formData.confirmPassword.length > 0 && (
                            <p style={{
                                fontSize: '0.78rem', margin: '4px 0 0',
                                color: formData.password === formData.confirmPassword ? '#10b981' : '#ef4444'
                            }}>
                                {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', marginTop: '8px' }}
                    >
                        {loading ? 'Updating Password...' : 'Update Password'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <Link to="/login" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ArrowLeft size={14} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
