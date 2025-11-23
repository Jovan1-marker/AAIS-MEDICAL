import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';

function News() {
  const [news, setNews] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState(new Set());
  const [noticeModal, setNoticeModal] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    source: 'manual'
  });

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    try {
      const response = await axios.get('/api/news');
      setNews(response.data);
    } catch (error) {
      console.error('Error loading news:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/news', formData);
      setShowModal(false);
      setFormData({
        title: '',
        content: '',
        source: 'manual'
      });
      loadNews();
      alert('News post added successfully');
    } catch (error) {
      console.error('Error adding news:', error);
      alert('Error adding news');
    }
  };

  const toggleSelectForDelete = (newsId) => {
    const newSelected = new Set(selectedForDelete);
    if (newSelected.has(newsId)) {
      newSelected.delete(newsId);
    } else {
      newSelected.add(newsId);
    }
    setSelectedForDelete(newSelected);
  };

  const handleDeleteClick = (newsId) => {
    setNoticeModal({
      type: 'confirm',
      title: 'Are you sure you want to delete this news post?',
      onConfirm: () => deleteNews([newsId]),
      onCancel: () => setNoticeModal(null)
    });
  };

  const handleDeleteBulk = () => {
    setNoticeModal({
      type: 'confirm',
      title: `Are you sure you want to delete ${selectedForDelete.size} news post(s)?`,
      onConfirm: () => deleteNews(Array.from(selectedForDelete)),
      onCancel: () => setNoticeModal(null)
    });
  };

  const deleteNews = async (newsIds) => {
    try {
      for (const newsId of newsIds) {
        await axios.delete(`/api/news/${newsId}`);
      }
      setNoticeModal({
        type: 'success',
        title: 'News post deleted successfully',
        onClose: () => {
          setNoticeModal(null);
          setSelectedForDelete(new Set());
          loadNews();
        }
      });
    } catch (error) {
      console.error('Error deleting news:', error);
      setNoticeModal({
        type: 'error',
        title: 'Error deleting news post',
        onClose: () => setNoticeModal(null)
      });
    }
  };

  return (
    <div>
      <div className="header">
        <h2>News & Announcements</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Add Announcement
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>
            <Bell size={24} />
            Latest News
          </h3>
          {selectedForDelete.size > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteBulk}>
              Delete {selectedForDelete.size} selected
            </button>
          )}
        </div>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Clinic announcements and news updates. Facebook integration can be configured to automatically fetch posts.
        </p>
        <div className="news-feed">
          {news.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <Bell size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <p>No news or announcements yet</p>
            </div>
          ) : (
            news.map((item) => (
              <div key={item.id} className={`news-item ${selectedForDelete.has(item.id) ? 'row-selected' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px', padding: '12px', borderRadius: '4px', background: selectedForDelete.has(item.id) ? '#e8f5e9' : 'transparent' }}>
                  <div style={{ flex: 1, display: 'flex', gap: '12px' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedForDelete.has(item.id)}
                      onChange={() => toggleSelectForDelete(item.id)}
                      style={{ marginTop: '4px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4>{item.title}</h4>
                      <p>{item.content}</p>
                      <div className="news-meta">
                        <span>Source: {item.source || 'Manual'}</span> • 
                        <span> {new Date(item.posted_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '14px', whiteSpace: 'nowrap' }}
                    onClick={() => handleDeleteClick(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <h3>Facebook Integration</h3>
        <p style={{ color: '#666', marginBottom: '16px' }}>
          To connect your clinic's Facebook page and automatically fetch posts, you'll need to configure the Facebook API credentials.
        </p>
        <div style={{ padding: '20px', background: 'var(--gray)', borderRadius: '8px', border: '2px dashed var(--light-green)' }}>
          <p><strong>Setup Instructions:</strong></p>
          <ol style={{ marginLeft: '20px', marginTop: '12px', lineHeight: '1.8' }}>
            <li>Create a Facebook App in Facebook Developers Console</li>
            <li>Get your Page Access Token</li>
            <li>Add credentials to the system configuration</li>
            <li>Posts will automatically sync from your Facebook page</li>
          </ol>
        </div>
      </div>

      {noticeModal && (
        <div className="notice-overlay">
          <div className="notice-modal">
            <p>{noticeModal.title}</p>
            <div className="notice-buttons">
              {noticeModal.type === 'confirm' ? (
                <>
                  <button className="btn btn-primary" onClick={noticeModal.onConfirm}>OK</button>
                  <button className="btn btn-outline" onClick={noticeModal.onCancel}>Cancel</button>
                </>
              ) : (
                <button className="btn btn-primary" onClick={noticeModal.onClose}>OK</button>
              )}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Announcement</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Announcement title..."
                />
              </div>
              <div className="form-group">
                <label>Content *</label>
                <textarea
                  rows="6"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write your announcement here..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Post Announcement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default News;
