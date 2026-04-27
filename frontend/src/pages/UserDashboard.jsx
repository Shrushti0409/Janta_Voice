import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import ComplaintCard from '../components/ComplaintCard';
import { Filter, Megaphone, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const [complaints, setComplaints] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [filter, setFilter] = useState('all'); // all, my
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const endpoint = filter === 'my' ? '/api/complaints/my' : '/api/complaints';
            const [compRes, annRes] = await Promise.all([
                axios.get(endpoint, config),
                axios.get('/api/announcements')
            ]);
            setComplaints(compRes.data);
            setAnnouncements(annRes.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filter]);

    const handleUpvoteUpdate = (id, newUpvotes) => {
        setComplaints(complaints.map(c => 
            c._id === id ? { ...c, upvotes: newUpvotes } : c
        ));
    };

    const handleImageDeleted = (id) => {
        setComplaints(complaints.map(c =>
            c._id === id ? { ...c, actionImage: '' } : c
        ));
    };

    return (
        <div>
            <div className="flex-between mb-4 animate-fade-in" style={{ paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                    <h1>Village Dashboard</h1>
                    <p className="text-muted">Stay updated with {user.village}'s latest issues and announcements.</p>
                </div>
                <Link to="/submit" className="btn btn-primary">
                    <PlusCircle size={20} /> New Complaint
                </Link>
            </div>

            <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
                <div style={{ flex: 2 }}>
                    <div className="flex-between mb-4">
                        <h2>Recent Issues</h2>
                        <div className="flex">
                            <Filter size={18} className="text-muted"/>
                            <select 
                                className="form-control" 
                                style={{ width: 'auto', padding: '6px 12px' }}
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="all">Community Complaints</option>
                                <option value="my">My Complaints</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <p>Loading complaints...</p>
                    ) : complaints.length === 0 ? (
                        <div className="card text-center text-muted">No complaints found.</div>
                    ) : (
                        complaints.map(complaint => (
                            <ComplaintCard 
                                key={complaint._id} 
                                complaint={complaint} 
                                onUpvote={handleUpvoteUpdate}
                                onImageDeleted={handleImageDeleted}
                            />
                        ))
                    )}
                </div>

                <div style={{ flex: 1, position: 'sticky', top: '100px' }}>
                    <div className="card" style={{ background: 'var(--color-primary-light)', border: 'none' }}>
                        <h3 className="flex mb-4" style={{ color: 'var(--color-primary-dark)' }}>
                            <Megaphone size={20} /> Announcements
                        </h3>
                        {announcements.length === 0 ? (
                            <p style={{ color: 'var(--color-text-main)', textAlign: 'center' }}>No announcements yet</p>
                        ) : (
                            announcements.map(ann => (
                                <div key={ann._id} style={{ background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '10px' }}>
                                    <span className="badge badge-warning mb-4">{ann.category}</span>
                                    <p style={{ margin: '8px 0', fontSize: '0.95rem', fontWeight: 'bold' }}>{ann.title}</p>
                                    <p style={{ margin: '8px 0', fontSize: '0.9rem' }}>{ann.content.substring(0, 150)}...</p>
                                    <small className="text-muted">By {ann.author?.name || 'Admin'} • {new Date(ann.createdAt).toLocaleDateString()}</small>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
