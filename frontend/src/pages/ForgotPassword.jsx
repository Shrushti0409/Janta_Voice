import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await axios.post('/api/auth/forgot-password', { email });
            setSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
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
                    <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Check Your Email</h2>
                    <p style={{ color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                        If an account exists for <strong>{email}</strong>, we've sent a password reset link.
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '32px' }}>
                        The link expires in <strong>10 minutes</strong>. Check your spam folder if you don't see the email.
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <ArrowLeft size={16} /> Back to Login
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
                        <Mail size={28} color="var(--color-primary)" />
                    </div>
                    <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Forgot Password?</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>
                        Enter your registered email and we'll send you a reset link.
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171',
                        padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
                        fontSize: '0.9rem'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="your.email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <Send size={16} />
                        {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <Link
                        to="/login"
                        style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <ArrowLeft size={14} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
