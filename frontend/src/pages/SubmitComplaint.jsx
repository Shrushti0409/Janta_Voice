import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import MapSelector from '../components/MapSelector';
import VoiceRecorder from '../components/VoiceRecorder';
import { Send, UploadCloud, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SubmitComplaint = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [form, setForm] = useState({ title: '', category: 'water', description: '', emergencyFlag: false });
    const [location, setLocation] = useState(null);
    const [media, setMedia] = useState([]);
    const [voiceBlob, setVoiceBlob] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const handleFileChange = (e) => {
        setMedia(Array.from(e.target.files).slice(0, 3)); // Max 3 files
    };

    // AI Auto Categorizer
    useEffect(() => {
        const text = form.description.toLowerCase();
        
        const waterKeywords = ['water', 'pipe', 'leak', 'dry', 'pani', 'tap'];
        const electricKeywords = ['wire', 'light', 'shock', 'spark', 'pole', 'current', 'electricity'];
        const roadKeywords = ['road', 'pothole', 'street', 'broken', 'rasta'];
        const garbageKeywords = ['garbage', 'trash', 'waste', 'dump', 'kachra'];

        let detectedCategory = null;
        if (waterKeywords.some(kw => text.includes(kw))) detectedCategory = 'water';
        else if (electricKeywords.some(kw => text.includes(kw))) detectedCategory = 'electricity';
        else if (roadKeywords.some(kw => text.includes(kw))) detectedCategory = 'road';
        else if (garbageKeywords.some(kw => text.includes(kw))) detectedCategory = 'garbage';

        if (detectedCategory && detectedCategory !== form.category) {
            setForm(prev => ({ ...prev, category: detectedCategory }));
        }
    }, [form.description]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('category', form.category);
        formData.append('description', form.description);
        formData.append('emergencyFlag', form.emergencyFlag);
        if (location) formData.append('location', JSON.stringify(location));

        // Append images/videos
        media.forEach((file) => formData.append('media', file));

        // Append voice note if exists
        if (voiceBlob) {
            formData.append('media', voiceBlob, `voice_note_${Date.now()}.webm`);
        }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'multipart/form-data' } };
            await axios.post('/api/complaints', formData, config);
            navigate('/');
        } catch (error) {
            console.error(error);
            alert('Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
            <h1 className="mb-4">{t('New Complaint')}</h1>
            
            <form onSubmit={handleSubmit} className="card">
                <div style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                        <div className="form-group">
                            <label>{t('Title')}</label>
                            <input type="text" name="title" className="form-control" placeholder="E.g. Broken water pipeline" onChange={handleChange} required />
                        </div>
                        
                        <div className="form-group">
                            <label>{t('Category')} (AI Auto-Sensed)</label>
                            <select name="category" className="form-control" value={form.category} onChange={handleChange}>
                                <option value="water">🚰 Water</option>
                                <option value="electricity">💡 Electricity</option>
                                <option value="road">🛣 Road & Transport</option>
                                <option value="garbage">🗑 Sanitation/Garbage</option>
                                <option value="street_light">🏮 Street Light</option>
                                <option value="other">📋 Other</option>
                            </select>
                        </div>
                        
                        <div className="form-group">
                            <label>{t('Description')}</label>
                            <textarea name="description" className="form-control" rows="4" placeholder="Explain the issue clearly..." value={form.description} onChange={handleChange} required></textarea>
                        </div>

                        <div className="form-group" style={{ 
                            background: '#fee2e2', padding: '15px', borderRadius: '8px', border: '1px solid #f87171' 
                        }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#dc2626', cursor: 'pointer' }}>
                                <input type="checkbox" name="emergencyFlag" onChange={handleChange} style={{ width: '20px', height: '20px' }} />
                                <strong><AlertTriangle size={18}/> Mark as Emergency (High Priority)</strong>
                            </label>
                            <p style={{ margin: '5px 0 0 30px', fontSize: '0.85rem', color: '#991b1b' }}>Only check this for severe issues like exposed live wires or major pipe bursts.</p>
                        </div>
                    </div>

                    <div style={{ flex: 1 }}>
                        <div className="form-group">
                            <label>Pin Location on Map</label>
                            <MapSelector onLocationSelect={setLocation} />
                        </div>

                        <div className="form-group">
                            <label><UploadCloud size={16}/> Upload Evidence (Photos/Videos max 3)</label>
                            <input type="file" className="form-control" multiple accept="image/*,video/*" onChange={handleFileChange} />
                            {media.length > 0 && <p className="text-muted mt-2" style={{ fontSize: '0.85rem' }}>{media.length} file(s) selected.</p>}
                        </div>

                        <div className="form-group">
                            <label>Add Voice Note (For illiterate users)</label>
                            <VoiceRecorder onAudioRecorded={setVoiceBlob} />
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '20px', borderTop: '1px solid #e2e8f0', paddingTop: '20px', textAlign: 'right' }}>
                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }} disabled={loading}>
                        <Send size={18} /> {loading ? 'Submitting...' : 'Submit Complaint'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SubmitComplaint;
