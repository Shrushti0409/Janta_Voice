import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Lock, Eye, EyeOff, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

const ChangePassword = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [show, setShow] = useState({ current: false, newPwd: false, confirm: false });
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

    const strength = getStrength(formData.newPassword);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const toggleShow = (field) => setShow(prev => ({ ...prev, [field]: !prev[field] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('New passwords do not match');
            return;
        }
        if (formData.newPassword.length < 6) {
            setError('New password must be at least 6 characters');
            return;
        }
        if (formData.currentPassword === formData.newPassword) {
            setError('New password must be different from current password');
            return;
        }

        setLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put('/api/auth/change-password', {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword,
            }, config);

            setSuccess(true);
            setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => navigate('/dashboard'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to change password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const EyeToggle = ({ field, visible }) => (
        <button
            type="button"
            onClick={() => toggleShow(field)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}
        >
            {visible ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
        </button>
    );

    return (
        <div style={{ maxWidth: '520px', margin: '40px auto' }} className="animate-fade-in">
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <ShieldCheck size={30} color="var(--color-primary)" /> Change Password
                </h1>
                <p className="text-muted">Logged in as <strong>{user?.name}</strong> · {user?.email}</p>
            </div>

            <div className="card" style={{ padding: '36px' }}>
                {success && (
                    <div style={{
                        background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: '10px',
                        padding: '20px', marginBottom: '24px', textAlign: 'center'
                    }}>
                        <CheckCircle size={32} color="#059669" style={{ marginBottom: '8px' }} />
                        <p style={{ color: '#065f46', fontWeight: '600', margin: '0 0 4px' }}>
                            Password changed successfully!
                        </p>
                        <p style={{ color: '#047857', fontSize: '0.85rem', margin: 0 }}>
                            A confirmation email has been sent. Redirecting to dashboard...
                        </p>
                    </div>
                )}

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
                            <Lock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                            Current Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show.current ? 'text' : 'password'}
                                name="currentPassword"
                                className="form-control"
                                placeholder="Your current password"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                required
                                autoFocus
                            />
                            <EyeToggle field="current" visible={show.current} />
                        </div>
                    </div>

                    <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '8px 0 20px' }} />

                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show.newPwd ? 'text' : 'password'}
                                name="newPassword"
                                className="form-control"
                                placeholder="Min. 6 characters"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                            />
                            <EyeToggle field="newPwd" visible={show.newPwd} />
                        </div>

                        {formData.newPassword.length > 0 && (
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
                                    {strength.level < 4 && strength.level >= 2 && ' — try adding uppercase + numbers'}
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
                                type={show.confirm ? 'text' : 'password'}
                                name="confirmPassword"
                                className="form-control"
                                placeholder="Re-enter new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <EyeToggle field="confirm" visible={show.confirm} />
                        </div>
                        {formData.confirmPassword.length > 0 && (
                            <p style={{
                                fontSize: '0.78rem', margin: '4px 0 0',
                                color: formData.newPassword === formData.confirmPassword ? '#10b981' : '#ef4444'
                            }}>
                                {formData.newPassword === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </p>
                        )}
                    </div>

                    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '12px 16px', marginBottom: '24px' }}>
                        <p style={{ fontSize: '0.82rem', color: '#0369a1', margin: 0, lineHeight: '1.6' }}>
                            💡 <strong>Tips:</strong> Use at least 8 characters · Mix uppercase, lowercase, numbers · Avoid using your name or village name
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || success}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <ShieldCheck size={18} />
                        {loading ? 'Updating Password...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
