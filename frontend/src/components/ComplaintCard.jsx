import React, { useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ThumbsUp, MapPin, Calendar, CheckCircle2, Clock, AlertTriangle, Trash2 } from 'lucide-react';

const ComplaintCard = ({ complaint, onUpvote, onImageDeleted }) => {
  const { user } = useContext(AuthContext);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved': return <span className="badge badge-success"><CheckCircle2 size={12}/> Resolved</span>;
      case 'In Progress': return <span className="badge badge-warning"><Clock size={12}/> In Progress</span>;
      case 'Rejected': return <span className="badge badge-danger">Rejected</span>;
      default: return <span className="badge badge-info"><Clock size={12}/> Pending</span>;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'water': return '🚰';
      case 'electricity': return '💡';
      case 'road': return '🛣';
      case 'garbage': return '🗑';
      case 'street_light': return '🏮';
      default: return '📋';
    }
  };

  const handleUpvote = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.put(`/api/complaints/${complaint._id}/upvote`, {}, config);
      if (onUpvote) onUpvote(complaint._id, res.data.upvotes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteActionImage = async () => {
    if (!window.confirm('Are you sure you want to delete this action image?')) {
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`/api/admin/complaints/${complaint._id}/action-image`, config);
      if (onImageDeleted) onImageDeleted(complaint._id);
    } catch (err) {
      alert('Failed to delete image: ' + err.response?.data?.message);
      console.error(err);
    }
  };

  const hasUpvoted = complaint.upvotes?.includes(user._id);

  return (
    <div className="card animate-fade-in" style={{ marginBottom: '20px' }}>
      <div className="flex-between" style={{ marginBottom: '12px' }}>
        <div className="flex">
          <span style={{ fontSize: '1.5rem', background: '#f1f5f9', padding: '10px', borderRadius: '50%' }}>
            {getCategoryIcon(complaint.category)}
          </span>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {complaint.title}
                {complaint.emergencyFlag && <span className="badge badge-danger"><AlertTriangle size={12}/> Emergency</span>}
            </h3>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>
              <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              {new Date(complaint.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        {getStatusBadge(complaint.status)}
      </div>
      
      <p style={{ color: 'var(--color-text-main)', marginBottom: '16px' }}>{complaint.description}</p>
      
      {complaint.location?.lat && (
         <p className="text-muted flex" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
         <MapPin size={16} color="var(--color-danger)" /> 
         Location tagged
       </p>
      )}

      {complaint.mediaPaths && complaint.mediaPaths.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '16px' }}>
              {complaint.mediaPaths.map((path, idx) => (
                  <img key={idx} src={`http://localhost:5000${path}`} alt="Proof" style={{ height: '80px', borderRadius: '8px', objectFit: 'cover' }} />
              ))}
          </div>
      )}
      
      <div className="flex-between" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
        <button 
          onClick={handleUpvote} 
          className={`btn ${hasUpvoted ? 'btn-primary' : 'btn-outline'}`} 
          style={{ padding: '6px 12px', fontSize: '0.9rem' }}
        >
          <ThumbsUp size={16} fill={hasUpvoted ? 'currentColor' : 'none'} />
          {complaint.upvotes?.length || 0} Support
        </button>
        <span className="text-muted" style={{ fontSize: '0.85rem' }}>
            ID: #{complaint._id.slice(-6).toUpperCase()}
        </span>
      </div>

      {complaint.adminRemarks && (
          <div style={{ marginTop: '16px', padding: '10px', background: '#fef3c7', borderRadius: '8px', fontSize: '0.9rem' }}>
              <strong>Authorities Update: </strong> {complaint.adminRemarks}
          </div>
      )}

      {complaint.actionImage ? (
          <div style={{ marginTop: '16px', padding: '10px', background: '#f0f9ff', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Action Taken:</strong>
                  {user?.role === 'admin' && (
                      <button 
                          onClick={handleDeleteActionImage}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Delete image"
                      >
                          <Trash2 size={18} color="#dc2626" />
                      </button>
                  )}
              </div>
              <img src={`http://localhost:5000${complaint.actionImage}`} alt="Action Proof" style={{ width: '100%', maxWidth: '300px', borderRadius: '8px', marginTop: '8px' }} />
          </div>
      ) : (
          <div style={{ marginTop: '16px', padding: '10px', background: '#fef2f2', borderRadius: '8px', fontSize: '0.9rem', color: '#dc2626' }}>
              <strong>No action taken yet</strong>
          </div>
      )}
    </div>
  );
};

export default ComplaintCard;
