import React, { useState, useEffect } from 'react';
import { Plus, Activity, Trash2 } from 'lucide-react';
import axios from 'axios';

function Checkups() {
  const [checkupTypes, setCheckupTypes] = useState([]);
  const [freeCheckups, setFreeCheckups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState(new Set());
  const [selectedScheduleDelete, setSelectedScheduleDelete] = useState(new Set());
  const [noticeModal, setNoticeModal] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [scheduleData, setScheduleData] = useState({
    checkup_type_id: '',
    schedule_date: '',
    schedule_time: '',
    available_slots: '',
    announcement: ''
  });

  useEffect(() => {
    loadCheckupTypes();
    loadFreeCheckups();
  }, []);

  const loadCheckupTypes = async () => {
    try {
      const response = await axios.get('/api/checkup-types');
      setCheckupTypes(response.data);
    } catch (error) {
      console.error('Error loading checkup types:', error);
    }
  };

  const loadFreeCheckups = async () => {
    try {
      const response = await axios.get('/api/free-checkups');
      setFreeCheckups(response.data);
    } catch (error) {
      console.error('Error loading free checkups:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/checkup-types', {
        ...formData,
        required_fields: {}
      });
      setShowModal(false);
      setFormData({ name: '', description: '' });
      loadCheckupTypes();
    } catch (error) {
      console.error('Error adding checkup type:', error);
      alert('Error adding checkup type');
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/free-checkups', scheduleData);
      setShowScheduleModal(false);
      setScheduleData({
        checkup_type_id: '',
        schedule_date: '',
        schedule_time: '',
        available_slots: '',
        announcement: ''
      });
      loadFreeCheckups();
      alert('Free checkup schedule created!');
    } catch (error) {
      console.error('Error scheduling checkup:', error);
      alert('Error scheduling checkup');
    }
  };

  const toggleSelectForDelete = (checkupId) => {
    const newSelected = new Set(selectedForDelete);
    if (newSelected.has(checkupId)) {
      newSelected.delete(checkupId);
    } else {
      newSelected.add(checkupId);
    }
    setSelectedForDelete(newSelected);
  };

  const toggleSelectScheduleDelete = (scheduleId) => {
    const newSelected = new Set(selectedScheduleDelete);
    if (newSelected.has(scheduleId)) {
      newSelected.delete(scheduleId);
    } else {
      newSelected.add(scheduleId);
    }
    setSelectedScheduleDelete(newSelected);
  };

  const handleDeleteCheckup = (checkupId) => {
    setNoticeModal({
      type: 'confirm',
      title: 'Are you sure you want to delete this checkup type?',
      onConfirm: () => deleteCheckups([checkupId]),
      onCancel: () => setNoticeModal(null)
    });
  };

  const handleDeleteBulkCheckups = () => {
    setNoticeModal({
      type: 'confirm',
      title: `Are you sure you want to delete ${selectedForDelete.size} checkup type(s)?`,
      onConfirm: () => deleteCheckups(Array.from(selectedForDelete)),
      onCancel: () => setNoticeModal(null)
    });
  };

  const deleteCheckups = async (checkupIds) => {
    try {
      for (const checkupId of checkupIds) {
        await axios.delete(`/api/checkup-types/${checkupId}`);
      }
      setNoticeModal({
        type: 'success',
        title: 'Checkup type deleted successfully',
        onClose: () => {
          setNoticeModal(null);
          setSelectedForDelete(new Set());
          loadCheckupTypes();
        }
      });
    } catch (error) {
      console.error('Error deleting checkups:', error);
      setNoticeModal({
        type: 'error',
        title: 'Error deleting checkup type',
        onClose: () => setNoticeModal(null)
      });
    }
  };

  const handleDeleteSchedule = (scheduleId) => {
    setNoticeModal({
      type: 'confirm',
      title: 'Are you sure you want to delete this schedule?',
      onConfirm: () => deleteSchedules([scheduleId]),
      onCancel: () => setNoticeModal(null)
    });
  };

  const handleDeleteBulkSchedules = () => {
    setNoticeModal({
      type: 'confirm',
      title: `Are you sure you want to delete ${selectedScheduleDelete.size} schedule(s)?`,
      onConfirm: () => deleteSchedules(Array.from(selectedScheduleDelete)),
      onCancel: () => setNoticeModal(null)
    });
  };

  const deleteSchedules = async (scheduleIds) => {
    try {
      for (const scheduleId of scheduleIds) {
        await axios.delete(`/api/free-checkups/${scheduleId}`);
      }
      setNoticeModal({
        type: 'success',
        title: 'Schedule deleted successfully',
        onClose: () => {
          setNoticeModal(null);
          setSelectedScheduleDelete(new Set());
          loadFreeCheckups();
        }
      });
    } catch (error) {
      console.error('Error deleting schedules:', error);
      setNoticeModal({
        type: 'error',
        title: 'Error deleting schedule',
        onClose: () => setNoticeModal(null)
      });
    }
  };

  const createDefaultCheckups = async () => {
    const defaults = [
      { name: 'Dental Checkup', description: 'Regular dental examination and cleaning' },
      { name: 'BMI Assessment', description: 'Body Mass Index and physical assessment' },
      { name: 'Vision Test', description: 'Eye examination and vision screening' },
      { name: 'General Physical', description: 'Comprehensive physical examination' }
    ];

    try {
      for (const checkup of defaults) {
        await axios.post('/api/checkup-types', {
          ...checkup,
          required_fields: {}
        });
      }
      loadCheckupTypes();
      setNoticeModal({
        type: 'success',
        title: '✓ Default checkup types created successfully!',
        onClose: () => setNoticeModal(null)
      });
    } catch (error) {
      console.error('Error creating default checkups:', error);
      setNoticeModal({
        type: 'error',
        title: 'Error creating default checkup types. Make sure backend is running.',
        onClose: () => setNoticeModal(null)
      });
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Checkup Management</h2>
        <div className="header-actions">
          {checkupTypes.length === 0 && (
            <button className="btn btn-outline" onClick={createDefaultCheckups} style={{ background: 'var(--gold)', color: 'var(--dark-green)', fontWeight: '600' }}>
              <Plus size={20} />
              Create Defaults
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => setShowScheduleModal(true)}>
            <Plus size={20} />
            Schedule Free Checkup
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Add Checkup Type
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>
            <Activity size={24} />
            Checkup Types
          </h3>
          {selectedForDelete.size > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteBulkCheckups}>
              Delete {selectedForDelete.size} selected
            </button>
          )}
        </div>
        {checkupTypes.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <p style={{ marginBottom: '16px', color: '#666' }}>No checkup types available - Click "Create Defaults" button above to add them!</p>
          </div>
        )}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedForDelete.size === checkupTypes.length && checkupTypes.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedForDelete(new Set(checkupTypes.map(c => c.id)));
                      } else {
                        setSelectedForDelete(new Set());
                      }
                    }}
                  />
                </th>
                <th>Checkup Name</th>
                <th>Description</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {checkupTypes.map((checkup) => (
                <tr key={checkup.id} className={selectedForDelete.has(checkup.id) ? 'row-selected' : ''}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedForDelete.has(checkup.id)}
                      onChange={() => toggleSelectForDelete(checkup.id)}
                    />
                  </td>
                  <td><strong>{checkup.name}</strong></td>
                  <td>{checkup.description}</td>
                  <td>{new Date(checkup.created_at).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: '14px' }}
                      onClick={() => handleDeleteCheckup(checkup.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Scheduled Free Checkups</h3>
          {selectedScheduleDelete.size > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteBulkSchedules}>
              Delete {selectedScheduleDelete.size} selected
            </button>
          )}
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedScheduleDelete.size === freeCheckups.length && freeCheckups.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedScheduleDelete(new Set(freeCheckups.map(f => f.id)));
                      } else {
                        setSelectedScheduleDelete(new Set());
                      }
                    }}
                  />
                </th>
                <th>Checkup Type</th>
                <th>Date</th>
                <th>Time</th>
                <th>Available Slots</th>
                <th>Announcement</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {freeCheckups.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    No free checkups scheduled
                  </td>
                </tr>
              ) : (
                freeCheckups.map((checkup) => (
                  <tr key={checkup.id} className={selectedScheduleDelete.has(checkup.id) ? 'row-selected' : ''}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedScheduleDelete.has(checkup.id)}
                        onChange={() => toggleSelectScheduleDelete(checkup.id)}
                      />
                    </td>
                    <td>{checkup.checkup_name}</td>
                    <td>{new Date(checkup.schedule_date).toLocaleDateString()}</td>
                    <td>{checkup.schedule_time}</td>
                    <td>{checkup.available_slots}</td>
                    <td>{checkup.announcement || '-'}</td>
                    <td>
                      <button 
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                        onClick={() => handleDeleteSchedule(checkup.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
              <h3>Add Checkup Type</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Checkup Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add Checkup Type
              </button>
            </form>
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Schedule Free Checkup</h3>
              <button className="close-btn" onClick={() => setShowScheduleModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleScheduleSubmit}>
              <div className="form-group">
                <label>Checkup Type *</label>
                <select
                  required
                  value={scheduleData.checkup_type_id}
                  onChange={(e) => setScheduleData({ ...scheduleData, checkup_type_id: e.target.value })}
                >
                  <option value="">Select Checkup Type</option>
                  {checkupTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    required
                    value={scheduleData.schedule_date}
                    onChange={(e) => setScheduleData({ ...scheduleData, schedule_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input
                    type="time"
                    required
                    value={scheduleData.schedule_time}
                    onChange={(e) => setScheduleData({ ...scheduleData, schedule_time: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Available Slots *</label>
                <input
                  type="number"
                  required
                  value={scheduleData.available_slots}
                  onChange={(e) => setScheduleData({ ...scheduleData, available_slots: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Announcement</label>
                <textarea
                  rows="3"
                  value={scheduleData.announcement}
                  onChange={(e) => setScheduleData({ ...scheduleData, announcement: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Schedule Free Checkup
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkups;
