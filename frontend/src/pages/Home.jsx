import React, { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Chatbot from '../components/Chatbot';
import { 
  ArrowRight, 
  ShieldCheck, 
  MessageSquare, 
  TrendingUp, 
  Users, 
  MapPin, 
  Clock 
} from 'lucide-react';

const Home = () => {
    const { user } = useContext(AuthContext);

    // If user is already logged in, we might want to redirect them to dashboard
    // but the task says "Functional Home Page", so we'll show it but provide a clear link
    // to dashboard if they are already in.

    return (
        <div className="home-page animate-fade-in">
            {/* Hero Section */}
            <section style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '40px', 
                alignItems: 'center', 
                padding: '60px 0',
                minHeight: '80vh'
            }}>
                <div className="hero-content">
                    <span className="badge badge-success mb-2" style={{ fontSize: '0.9rem', padding: '6px 12px' }}>
                        Empowering Rural India
                    </span>
                    <h1 style={{ fontSize: '3.5rem', lineHeight: 1.1, marginBottom: '20px', color: 'var(--color-primary-dark)' }}>
                        Your Voice, Your Village, <span style={{ color: 'var(--color-primary)' }}>Your Progress.</span>
                    </h1>
                    <p className="text-muted" style={{ fontSize: '1.25rem', marginBottom: '32px', maxWidth: '500px' }}>
                        Janta Voice is a digital bridge between citizens and the Janta Panchayat. 
                        Submit complaints, track progress, and stay updated with your village's development—all in one place.
                    </p>
                    <div className="flex" style={{ gap: '15px' }}>
                        {user ? (
                            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '14px 28px' }}>
                                Go to Dashboard <ArrowRight size={20} />
                            </Link>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px' }}>
                                    Get Started <ArrowRight size={20} />
                                </Link>
                                <Link to="/login" className="btn btn-outline" style={{ padding: '14px 28px' }}>
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>
                <div className="hero-image" style={{ position: 'relative' }}>
                    <div style={{ 
                        borderRadius: 'var(--border-radius-lg)', 
                        overflow: 'hidden', 
                        boxShadow: 'var(--shadow-lg)',
                        border: '8px solid white',
                        transform: 'rotate(2deg)'
                    }}>
                        <img 
                            src="/assets/hero.png" 
                            alt="Smart Village" 
                            style={{ width: '100%', display: 'block' }} 
                        />
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '80px 0' }}>
                <div className="text-center mb-4">
                    <h2 style={{ fontSize: '2.5rem' }}>Features of Janta Voice</h2>
                    <p className="text-muted">A platform designed for transparency and community empowerment.</p>
                </div>
                
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: '24px', 
                    marginTop: '40px' 
                }}>
                    <div className="card">
                        <div style={{ background: 'var(--color-primary-light)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                            <MessageSquare color="var(--color-primary-dark)" size={24} />
                        </div>
                        <h3 className="mb-4">Easy Reporting</h3>
                        <p className="text-muted">Submit issues like water supply, street lighting, or road repairs with just a few clicks. Upload photos for clarity.</p>
                    </div>
                    
                    <div className="card">
                        <div style={{ background: '#e0f2fe', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                            <TrendingUp color="#0284c7" size={24} />
                        </div>
                        <h3 className="mb-4">Real-time Tracking</h3>
                        <p className="text-muted">Track the status of your complaints from 'Submitted' to 'Resolved'. Get live updates from the Janta Panchayat.</p>
                    </div>
                    
                    <div className="card">
                        <div style={{ background: '#fef3c7', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                            <ShieldCheck color="#d97706" size={24} />
                        </div>
                        <h3 className="mb-4">Transparent Governance</h3>
                        <p className="text-muted">Hold your local administration accountable. Every complaint is tracked and visualized for the whole community.</p>
                    </div>
                </div>
            </section>

            {/* Impact Section */}
            <section className="card" style={{ 
                margin: '80px 0', 
                background: 'var(--color-primary-dark)', 
                color: 'white',
                padding: '60px',
                display: 'flex',
                justifyContent: 'space-around',
                textAlign: 'center'
            }}>
                <div>
                    <h2 style={{ fontSize: '3rem', color: 'var(--color-primary-light)' }}>1.2k+</h2>
                    <p style={{ opacity: 0.8 }}>Issues Resolved</p>
                </div>
                <div>
                    <h2 style={{ fontSize: '3rem', color: 'var(--color-primary-light)' }}>45</h2>
                    <p style={{ opacity: 0.8 }}>Smart Villages</p>
                </div>
                <div>
                    <h2 style={{ fontSize: '3rem', color: 'var(--color-primary-light)' }}>98%</h2>
                    <p style={{ opacity: 0.8 }}>Satisfaction Rate</p>
                </div>
                <div>
                    <h2 style={{ fontSize: '3rem', color: 'var(--color-primary-light)' }}>24/7</h2>
                    <p style={{ opacity: 0.8 }}>Support</p>
                </div>
            </section>

            {/* How it Works Section */}
            <section style={{ padding: '80px 0' }}>
                <div className="text-center mb-4">
                    <h2 style={{ fontSize: '2.5rem' }}>How It Works</h2>
                    <p className="text-muted">Follow these simple steps to make an impact in your village.</p>
                </div>

                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginTop: '60px',
                    position: 'relative'
                }}>
                    {/* Visual Line */}
                    <div style={{ 
                        position: 'absolute', 
                        top: '40px', 
                        left: '10%', 
                        right: '10%', 
                        height: '2px', 
                        background: '#e2e8f0', 
                        zIndex: 0 
                    }}></div>

                    {[
                        { icon: <Users size={24}/>, title: "Register", desc: "Join your village community" },
                        { icon: <MessageSquare size={24}/>, title: "Submit", desc: "Describe the issue" },
                        { icon: <Clock size={24}/>, title: "Track", desc: "Wait for the updates" },
                        { icon: <ShieldCheck size={24}/>, title: "Resolve", desc: "See the changes" }
                    ].map((step, idx) => (
                        <div key={idx} style={{ 
                            flex: 1, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center',
                            zIndex: 1
                        }}>
                            <div style={{ 
                                background: idx === 3 ? 'var(--color-primary)' : 'white', 
                                color: idx === 3 ? 'white' : 'var(--color-primary)',
                                width: '80px', 
                                height: '80px', 
                                borderRadius: '50%', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                boxShadow: 'var(--shadow-md)',
                                border: '4px solid white',
                                marginBottom: '20px'
                            }}>
                                {step.icon}
                            </div>
                            <h4 style={{ marginBottom: '8px' }}>{step.title}</h4>
                            <p className="text-muted" style={{ fontSize: '0.9rem' }}>{step.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer / Join CTA */}
            <section style={{ 
                padding: '80px 0', 
                background: '#f1f5f9', 
                borderRadius: 'var(--border-radius-lg)',
                textAlign: 'center',
                marginTop: '40px'
            }}>
                <h2 style={{ marginBottom: '20px' }}>Ready to contribute?</h2>
                <p className="text-muted mb-4">Join thousands of villagers who are making their voices heard.</p>
                {!user && (
                    <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px' }}>
                        Create Your Account Now
                    </Link>
                )}
            </section>

            <footer style={{ padding: '40px 0', borderTop: '1px solid #e2e8f0', marginTop: '60px', textAlign: 'center' }}>
                <p className="text-muted">&copy; 2026 Janta Voice. A community-led initiative for a better tomorrow.</p>
            </footer>
            <Chatbot />
        </div>
    );
};

export default Home;
