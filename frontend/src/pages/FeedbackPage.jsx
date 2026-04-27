import React, { useState } from 'react';
import axios from 'axios';
import { MessageCircle, Mail, User, Send } from 'lucide-react';

const FeedbackPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post('/api/feedback', formData);
            setSubmitted(true);
            setFormData({ name: '', email: '', message: '' });
            setTimeout(() => setSubmitted(false), 5000);
        } catch (error) {
            alert('Error submitting feedback: ' + error.response?.data?.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="mb-6" style={{ paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <MessageCircle size={32} color="var(--color-primary)" /> Feedback
                </h1>
                <p className="text-muted">We value your feedback! Help us improve the GramVoice platform.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
                {/* Form */}
                <div className="card" style={{ padding: '32px' }}>
                    <h2 style={{ marginTop: 0, marginBottom: '24px' }}>Share Your Feedback</h2>

                    {submitted && (
                        <div style={{ background: '#d1fae5', border: '1px solid #6ee7b7', color: '#065f46', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
                            ✓ Thank you! Your feedback has been submitted successfully. We'll review it soon.
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', marginBottom: '8px' }}>
                                <User size={18} /> Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Your Name"
                                value={formData.name}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', marginBottom: '8px' }}>
                                <Mail size={18} /> Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="your.email@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', marginBottom: '8px' }}>
                                <MessageCircle size={18} /> Message
                            </label>
                            <textarea
                                name="message"
                                placeholder="Tell us what you think... (min 10 characters)"
                                value={formData.message}
                                onChange={handleChange}
                                className="form-control"
                                style={{ minHeight: '150px', resize: 'vertical' }}
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                            <Send size={18} /> {loading ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </form>
                </div>

                {/* Info Section */}
                <div>
                    <div className="card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', marginBottom: '20px' }}>
                        <h3 style={{ marginTop: 0 }}>What Kind of Feedback?</h3>
                        <ul style={{ paddingLeft: '20px', margin: '0' }}>
                            <li>Bug reports and technical issues</li>
                            <li>Feature requests and suggestions</li>
                            <li>User experience improvements</li>
                            <li>General comments and praise</li>
                            <li>Complaints about the service</li>
                        </ul>
                    </div>

                    <div className="card" style={{ background: '#f0f9ff', border: '2px solid var(--color-primary)' }}>
                        <h3 style={{ marginTop: 0, color: 'var(--color-primary)' }}>Response Time</h3>
                        <p>Our team reviews all feedback within 24-48 hours. We appreciate your patience and suggestions!</p>
                        <p style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: 0 }}>
                            Thank you for helping us serve you better! 🙏
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeedbackPage;
