import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { BarChart3, Users, Clock, CheckCircle2, AlertTriangle, Download, Map as MapIcon, Table as TableIcon, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ points }) => {
    const map = useMap();
    useEffect(() => {
        if (!points || points.length === 0) return;
        const heatLayer = L.heatLayer(points, { radius: 25, blur: 15, maxZoom: 17 }).addTo(map);
        return () => { map.removeLayer(heatLayer); };
    }, [points, map]);
    return null;
};

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [complaints, setComplaints] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'heatmap'
    const [uploading, setUploading] = useState(null); // id of complaint being uploaded
    const [currentFilter, setCurrentFilter] = useState('all'); // 'all', 'pending', 'resolved', 'emergency'
    const [announcements, setAnnouncements] = useState([]);
    const [announcementTitle, setAnnouncementTitle] = useState('');
    const [announcementContent, setAnnouncementContent] = useState('');
    const [announcementCategory, setAnnouncementCategory] = useState('General');
    const [submittingAnnouncement, setSubmittingAnnouncement] = useState(false);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const [compRes, statsRes, annoRes] = await Promise.all([
                axios.get('/api/admin/complaints', config),
                axios.get('/api/admin/analytics', config),
                axios.get('/api/announcements')
            ]);
            setComplaints(compRes.data);
            setAnalytics(statsRes.data);
            setAnnouncements(annoRes.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateStatus = async (id, status, assignedDept) => {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const adminRemarks = prompt('Enter remarks for user (optional):') || '';
        await axios.put(`/api/admin/complaints/${id}/status`, { status, adminRemarks, assignedDept }, config);
        fetchData();
    };

    const handleImageUpload = async (id, file) => {
        if (!file) return;
        setUploading(id);
        const formData = new FormData();
        formData.append('actionImage', file);
        const config = { 
            headers: { 
                Authorization: `Bearer ${user.token}`,
                'Content-Type': 'multipart/form-data'
            } 
        };
        try {
            await axios.post(`/api/admin/complaints/${id}/action-image`, formData, config);
            fetchData(); // Refresh to show the image
        } catch (error) {
            alert('Failed to upload image');
        } finally {
            setUploading(null);
        }
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Complaint Report', 14, 15);
        const tableData = complaints.map(c => [
            c.title,
            c.user.name,
            c.category,
            c.status,
            c.upvotes.length,
            new Date(c.createdAt).toLocaleDateString()
        ]);
        doc.autoTable({
            head: [['Complaint Title', 'User Name', 'Category', 'Status', 'Upvotes', 'Date']],
            body: tableData,
            startY: 25,
            theme: 'grid'
        });
        doc.save('Complaint_Report.pdf');
    };

    const handleSubmitAnnouncement = async (e) => {
        e.preventDefault();
        if (!announcementTitle.trim() || !announcementContent.trim()) {
            alert('Please fill in all fields');
            return;
        }

        setSubmittingAnnouncement(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post('/api/announcements', {
                title: announcementTitle,
                content: announcementContent,
                category: announcementCategory
            }, config);

            setAnnouncementTitle('');
            setAnnouncementContent('');
            setAnnouncementCategory('General');
            
            // Refresh announcements
            const res = await axios.get('/api/announcements');
            setAnnouncements(res.data);
            alert('Announcement posted successfully!');
        } catch (error) {
            alert('Failed to post announcement: ' + error.response?.data?.message);
        } finally {
            setSubmittingAnnouncement(false);
        }
    };

    const handleDeleteActionImage = async (id) => {
        if (!window.confirm('Delete this action image?')) return;
        
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`/api/admin/complaints/${id}/action-image`, config);
            fetchData();
        } catch (error) {
            alert('Failed to delete image');
        }
    };

    const filteredComplaints = complaints.filter(c => {
        if (currentFilter === 'pending') return c.status === 'Pending';
        if (currentFilter === 'resolved') return c.status === 'Resolved';
        if (currentFilter === 'emergency') return c.emergencyFlag;
        return true; // all
    });

    if (loading) return <div>Loading Admin Panel...</div>;

    return (
        <div className="animate-fade-in">
            <h1 className="mb-4 text-center">Admin Control Center</h1>
            
            <div className="analytics-grid">
                <div className="card text-center" style={{ borderTop: '4px solid var(--color-primary)', cursor: 'pointer' }} onClick={() => setCurrentFilter('all')}>
                    <BarChart3 size={32} color="var(--color-primary)" />
                    <h3>{analytics?.totalComplaints || 0}</h3>
                    <p className="text-muted">Total Complaints</p>
                </div>
                <div className="card text-center" style={{ borderTop: '4px solid var(--color-warning)', cursor: 'pointer' }} onClick={() => setCurrentFilter('pending')}>
                    <Clock size={32} color="var(--color-warning)" />
                    <h3>{analytics?.pending || 0}</h3>
                    <p className="text-muted">Pending</p>
                </div>
                <div className="card text-center" style={{ borderTop: '4px solid var(--color-success, #10b981)', cursor: 'pointer' }} onClick={() => setCurrentFilter('resolved')}>
                    <CheckCircle2 size={32} color="var(--color-success, #10b981)" />
                    <h3>{analytics?.resolved || 0}</h3>
                    <p className="text-muted">Resolved</p>
                </div>
                <div className="card text-center" style={{ borderTop: '4px solid var(--color-danger)', cursor: 'pointer' }} onClick={() => setCurrentFilter('emergency')}>
                    <AlertTriangle size={32} color="var(--color-danger)" />
                    <h3>{analytics?.emergency || 0}</h3>
                    <p className="text-muted text-danger font-bold">Emergencies</p>
                </div>
            </div>

            <div className="flex-between mb-4">
                <h2>{viewMode === 'table' ? 'Recent Complaints Desk' : 'Village Heatmap Analytics'}</h2>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button className="btn btn-outline" onClick={() => setViewMode(viewMode === 'table' ? 'heatmap' : 'table')}>
                        {viewMode === 'table' ? <MapIcon size={18}/> : <TableIcon size={18}/>}
                        {viewMode === 'table' ? 'View Thermal Map' : 'View Data Table'}
                    </button>
                    <button className="btn btn-primary" onClick={exportToPDF}>
                        <Download size={18} /> Export PDF Report
                    </button>
                </div>
            </div>

            {viewMode === 'table' ? (
                <div className="card table-container" style={{ padding: '0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '16px' }}>Status</th>
                            <th style={{ padding: '16px' }}>Title & User</th>
                            <th style={{ padding: '16px' }}>Category</th>
                            <th style={{ padding: '16px' }}>Upvotes</th>
                            <th style={{ padding: '16px' }}>Action Image</th>
                            <th style={{ padding: '16px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredComplaints.map(c => (
                            <tr key={c._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '16px' }}>
                                    {c.status === 'Resolved' && <span className="badge badge-success">Resolved</span>}
                                    {c.status === 'In Progress' && <span className="badge badge-warning">In Porgress</span>}
                                    {c.status === 'Pending' && <span className="badge badge-info">Pending</span>}
                                </td>
                                <td style={{ padding: '16px' }}>
                                    <strong>{c.title}</strong> {c.emergencyFlag && <AlertTriangle size={14} color="red"/>}
                                    <br />
                                    <small className="text-muted">By {c.user.name}</small>
                                </td>
                                <td style={{ padding: '16px', textTransform: 'capitalize' }}>{c.category}</td>
                                <td style={{ padding: '16px' }}>{c.upvotes.length}</td>
                                <td style={{ padding: '16px' }}>
                                    {c.actionImage ? (
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <a href={c.actionImage} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                                                View Image
                                            </a>
                                            <button 
                                                onClick={() => handleDeleteActionImage(c._id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                                                title="Delete image"
                                            >
                                                <Trash2 size={16} color="#dc2626" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="btn btn-outline btn-sm" style={{ cursor: uploading === c._id ? 'not-allowed' : 'pointer' }}>
                                            {uploading === c._id ? 'Uploading...' : 'Upload'}
                                            <input 
                                                type="file" 
                                                accept="image/*" 
                                                style={{ display: 'none' }} 
                                                onChange={(e) => handleImageUpload(c._id, e.target.files[0])} 
                                                disabled={uploading === c._id}
                                            />
                                        </label>
                                    )}
                                </td>
                                <td style={{ padding: '16px' }}>
                                    <select 
                                        className="form-control" 
                                        style={{ width: '140px', padding: '6px' }}
                                        value={c.status}
                                        onChange={(e) => updateStatus(c._id, e.target.value, c.assignedDept)}
                                    >
                                        <option value="Pending">🕒 Pending</option>
                                        <option value="In Progress">🛠 In Progress</option>
                                        <option value="Resolved">✅ Resolved</option>
                                        <option value="Rejected">❌ Rejected</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden', height: '500px' }}>
                    <MapContainer center={[18.5204, 73.8567]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
                        <TileLayer
                            attribution='&copy; OpenStreetMap'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <HeatmapLayer points={heatmapPoints} />
                    </MapContainer>
                </div>
            )}

            {/* Announcements Section */}
            <div className="card mb-4" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '24px' }}>
                <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'white' }}>📢 Create Announcement</h3>
                <form onSubmit={handleSubmitAnnouncement}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                        <input
                            type="text"
                            placeholder="Announcement Title"
                            value={announcementTitle}
                            onChange={(e) => setAnnouncementTitle(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: 'none' }}
                            required
                        />
                        <select
                            value={announcementCategory}
                            onChange={(e) => setAnnouncementCategory(e.target.value)}
                            style={{ padding: '10px', borderRadius: '6px', border: 'none' }}
                        >
                            <option value="General">General</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Alert">Alert</option>
                            <option value="Event">Event</option>
                        </select>
                    </div>
                    <textarea
                        placeholder="Announcement Content"
                        value={announcementContent}
                        onChange={(e) => setAnnouncementContent(e.target.value)}
                        style={{ padding: '10px', borderRadius: '6px', border: 'none', width: '100%', minHeight: '80px', marginBottom: '12px', fontFamily: 'inherit' }}
                        required
                    />
                    <button 
                        type="submit"
                        disabled={submittingAnnouncement}
                        style={{ background: 'white', color: '#667eea', padding: '10px 24px', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: submittingAnnouncement ? 'not-allowed' : 'pointer' }}
                    >
                        {submittingAnnouncement ? 'Posting...' : 'Post Announcement'}
                    </button>
                </form>
                
                <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                    <h4 style={{ color: 'white', marginTop: 0 }}>Recent Announcements:</h4>
                    {announcements.length === 0 ? (
                        <p style={{ color: 'rgba(255,255,255,0.8)' }}>No announcements yet</p>
                    ) : (
                        announcements.slice(0, 3).map(ann => (
                            <div key={ann._id} style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '6px', marginBottom: '8px' }}>
                                <strong>{ann.title}</strong>
                                <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)' }}>{ann.content.substring(0, 100)}...</p>
                                <small style={{ color: 'rgba(255,255,255,0.7)' }}>{new Date(ann.createdAt).toLocaleDateString()}</small>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
