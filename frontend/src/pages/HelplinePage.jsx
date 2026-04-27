import React from 'react';
import { Phone, Mail, AlertTriangle, Heart, Flame, Shield } from 'lucide-react';

const HelplinePage = () => {
    const emergencyContacts = [
        {
            id: 1,
            title: 'Police Emergency',
            number: '100',
            icon: Shield,
            color: '#3b82f6',
            description: 'For police assistance and security issues'
        },
        {
            id: 2,
            title: 'Ambulance / Medical',
            number: '102',
            icon: Heart,
            color: '#ef4444',
            description: 'Medical emergencies and ambulance services'
        },
        {
            id: 3,
            title: 'Fire Department',
            number: '101',
            icon: Flame,
            color: '#f97316',
            description: 'Fire emergencies and rescue services'
        }
    ];

    const supportContacts = [
        {
            id: 1,
            name: 'Janta Panchayat Office',
            email: 'contact@jantapanchayat.gov.in',
            phone: '+91-XX-XXXX-XXXX',
            icon: 'building'
        },
        {
            id: 2,
            name: 'GramVoice Support',
            email: 'support@gramvoice.in',
            phone: '+91-80-XXXX-XXXX',
            icon: 'help'
        },
        {
            id: 3,
            name: 'Grievance Redressal',
            email: 'grievance@jantapanchayat.gov.in',
            phone: '+91-23-XXXX-XXXX',
            icon: 'document'
        }
    ];

    return (
        <div className="animate-fade-in">
            <div className="mb-6" style={{ paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <Phone size={32} color="var(--color-primary)" /> Helpline & Emergency
                </h1>
                <p className="text-muted">Quick access to emergency services and support contacts for your needs.</p>
            </div>

            {/* Emergency Section */}
            <div className="mb-8">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--color-danger)', marginBottom: '24px' }}>
                    <AlertTriangle size={24} /> Emergency Contacts (24/7)
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                    {emergencyContacts.map(contact => {
                        const Icon = contact.icon;
                        return (
                            <div key={contact.id} className="card" style={{ borderLeft: `4px solid ${contact.color}`, padding: '24px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                    <div style={{ background: contact.color, color: 'white', padding: '12px', borderRadius: '50%' }}>
                                        <Icon size={24} />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{contact.title}</h3>
                                        <p style={{ margin: '4px 0 0 0', color: contact.color, fontWeight: 'bold', fontSize: '0.85rem' }}>EMERGENCY</p>
                                    </div>
                                </div>

                                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '12px' }}>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>DIAL</p>
                                    <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: contact.color }}>
                                        {contact.number}
                                    </p>
                                </div>

                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>{contact.description}</p>

                                <button 
                                    className="btn"
                                    style={{ 
                                        background: contact.color, 
                                        color: 'white', 
                                        border: 'none', 
                                        width: '100%', 
                                        marginTop: '16px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Phone size={16} style={{ marginRight: '8px' }} /> Call Now
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Support Contacts Section */}
            <div className="mb-8">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--color-primary)', marginBottom: '24px' }}>
                    <Mail size={24} /> Support & Grievance Contacts
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {supportContacts.map(contact => (
                        <div key={contact.id} className="card" style={{ padding: '24px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: 'var(--color-primary)' }}>
                                {contact.name}
                            </h3>

                            <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
                                <a 
                                    href={`tel:${contact.phone}`}
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px', 
                                        textDecoration: 'none',
                                        color: 'var(--color-primary)',
                                        padding: '8px 12px',
                                        background: '#f0f9ff',
                                        borderRadius: '6px',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#e0f2fe'}
                                    onMouseOut={(e) => e.currentTarget.style.background = '#f0f9ff'}
                                >
                                    <Phone size={18} />
                                    <span>{contact.phone}</span>
                                </a>

                                <a 
                                    href={`mailto:${contact.email}`}
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px', 
                                        textDecoration: 'none',
                                        color: 'var(--color-primary)',
                                        padding: '8px 12px',
                                        background: '#f0f9ff',
                                        borderRadius: '6px',
                                        transition: 'background 0.2s',
                                        wordBreak: 'break-all'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#e0f2fe'}
                                    onMouseOut={(e) => e.currentTarget.style.background = '#f0f9ff'}
                                >
                                    <Mail size={18} />
                                    <span>{contact.email}</span>
                                </a>
                            </div>

                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                                Available for all inquiries, complaints, and support requests.
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Information Section */}
            <div className="card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '32px', marginTop: '32px' }}>
                <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '1.25rem' }}>📞 Important Information</h3>
                <ul style={{ margin: '0', paddingLeft: '24px', lineHeight: '1.8' }}>
                    <li>Emergency numbers are available 24/7 for immediate assistance</li>
                    <li>For non-emergency complaints, please use the GramVoice app</li>
                    <li>Keep emergency numbers saved in your phone for quick access</li>
                    <li>In case of life-threatening emergency, always call your local emergency number first</li>
                    <li>Email responses typically take 24-48 hours for support contacts</li>
                </ul>
            </div>

            {/* Quick Tips */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginTop: '32px' }}>
                <div className="card" style={{ borderTop: '4px solid #3b82f6' }}>
                    <h4 style={{ margin: '0 0 8px 0' }}>🚨 During Emergencies</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Always call emergency services directly. Don't rely on apps or emails during emergencies.</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid #10b981' }}>
                    <h4 style={{ margin: '0 0 8px 0' }}>ℹ️ For Feedback</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Have suggestions? Visit our Feedback page to help us improve the service.</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
                    <h4 style={{ margin: '0 0 8px 0' }}>📝 Document Info</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Keep reference numbers handy when contacting support for faster resolution.</p>
                </div>
            </div>
        </div>
    );
};

export default HelplinePage;
