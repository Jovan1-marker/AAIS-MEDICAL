import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Edit2 } from 'lucide-react';
import axios from 'axios';

function Personnel() {
  const [personnel, setPersonnel] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedForDelete, setSelectedForDelete] = useState(new Set());
  const [noticeModal, setNoticeModal] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    password: '',
    email: '',
    phone: '',
    role: 'staff',
    specialization: ''
  });

  useEffect(() => {
    loadPersonnel();
  }, []);

  const loadPersonnel = async () => {
    try {
      const response = await axios.get('/api/personnel');
      setPersonnel(response.data);
    } catch (error) {
      console.error('Error loading personnel:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      // Update existing
      if (formData.role === 'doctor' && !formData.specialization) {
        alert('Please specify specialization for doctors');
        return;
      }
      try {
        await axios.put(`/api/personnel/${editingId}`, {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          specialization: formData.specialization
        });
        setShowModal(false);
        setEditingId(null);
        setFormData({
          full_name: '',
          username: '',
          password: '',
          email: '',
          phone: '',
          role: 'staff',
          specialization: ''
        });
        loadPersonnel();
        alert('Staff member updated successfully');
      } catch (error) {
        console.error('Error updating personnel:', error);
        alert(error.response?.data?.message || 'Error updating personnel');
      }
    } else {
      // Add new
      if (formData.role === 'doctor' && !formData.specialization) {
        alert('Please specify specialization for doctors');
        return;
      }
      try {
        await axios.post('/api/personnel', formData);
        setShowModal(false);
        setFormData({
          full_name: '',
          username: '',
          password: '',
          email: '',
          phone: '',
          role: 'staff',
          specialization: ''
        });
        loadPersonnel();
        alert('New member added successfully');
      } catch (error) {
        console.error('Error adding personnel:', error);
        alert(error.response?.data?.message || 'Error adding personnel');
      }
    }
  };

  const handleEditClick = (person) => {
    setEditingId(person.id);
    setFormData({
      full_name: person.full_name,
      username: person.username,
      password: '',
      email: person.email || '',
      phone: person.phone || '',
      role: person.role,
      specialization: person.specialization || ''
    });
    setShowModal(true);
  };

  const toggleSelectForDelete = (personId) => {
    const newSelected = new Set(selectedForDelete);
    if (newSelected.has(personId)) {
      newSelected.delete(personId);
    } else {
      newSelected.add(personId);
    }
    setSelectedForDelete(newSelected);
  };

  const handleDeleteClick = (personId) => {
    setNoticeModal({
      type: 'confirm',
      title: 'Are you sure you want to remove this staff member?',
      onConfirm: () => deletePersonnel([personId]),
      onCancel: () => setNoticeModal(null)
    });
  };

  const handleDeleteBulk = () => {
    setNoticeModal({
      type: 'confirm',
      title: `Are you sure you want to remove ${selectedForDelete.size} staff member(s)?`,
      onConfirm: () => deletePersonnel(Array.from(selectedForDelete)),
      onCancel: () => setNoticeModal(null)
    });
  };

  const deletePersonnel = async (personIds) => {
    try {
      for (const personId of personIds) {
        await axios.delete(`/api/personnel/${personId}`);
      }
      setNoticeModal({
        type: 'success',
        title: 'Staff member removed successfully',
        onClose: () => {
          setNoticeModal(null);
          setSelectedForDelete(new Set());
          loadPersonnel();
        }
      });
    } catch (error) {
      console.error('Error deleting personnel:', error);
      setNoticeModal({
        type: 'error',
        title: 'Error removing staff member',
        onClose: () => setNoticeModal(null)
      });
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case 'doctor': return 'badge-info';
      case 'nurse': return 'badge-success';
      case 'admin': return 'badge-danger';
      default: return 'badge-warning';
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Personnel</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => {
            setEditingId(null);
            setFormData({
              full_name: '',
              username: '',
              password: '',
              email: '',
              phone: '',
              role: 'staff',
              specialization: ''
            });
            setShowModal(true);
          }}>
            <Plus size={20} />
            Add New Member
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>
            <Users size={24} />
            All Personnel
          </h3>
          {selectedForDelete.size > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteBulk}>
              Delete {selectedForDelete.size} selected
            </button>
          )}
        </div>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Manage all clinic staff, doctors, nurses, and administrators who use the MIMS system.
        </p>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedForDelete.size === personnel.length && personnel.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedForDelete(new Set(personnel.map(p => p.id)));
                      } else {
                        setSelectedForDelete(new Set());
                      }
                    }}
                  />
                </th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Specialization</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {personnel.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                    No personnel added yet
                  </td>
                </tr>
              ) : (
                personnel.map((person) => (
                  <tr key={person.id} className={selectedForDelete.has(person.id) ? 'row-selected' : ''}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedForDelete.has(person.id)}
                        onChange={() => toggleSelectForDelete(person.id)}
                      />
                    </td>
                    <td><strong>{person.full_name}</strong></td>
                    <td>{person.username}</td>
                    <td>{person.email || '-'}</td>
                    <td>{person.phone || '-'}</td>
                    <td>
                      <span className={`badge ${getRoleColor(person.role)}`}>
                        {person.role.charAt(0).toUpperCase() + person.role.slice(1)}
                      </span>
                    </td>
                    <td>{person.specialization || '-'}</td>
                    <td>{new Date(person.created_at).toLocaleDateString()}</td>
                    <td style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                        onClick={() => handleEditClick(person)}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                        onClick={() => handleDeleteClick(person.id)}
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
              <h3>{editingId ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Role *</label>
                  <select
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="staff">Staff</option>
                    <option value="nurse">Nurse</option>
                    <option value="doctor">Doctor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              {formData.role === 'doctor' && (
                <div className="form-group">
                  <label>Specialization *</label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    placeholder="e.g., General Medicine, Pediatrics"
                  />
                </div>
              )}
              {!editingId && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Username *</label>
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                </div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {editingId ? 'Update Staff Member' : 'Add Staff Member'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Personnel;
