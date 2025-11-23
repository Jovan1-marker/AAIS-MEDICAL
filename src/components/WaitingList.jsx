import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, AlertCircle } from 'lucide-react';
import axios from 'axios';

function WaitingList() {
  const [waitingList, setWaitingList] = useState([]);
  const [patients, setPatients] = useState([]);
  const [checkupTypes, setCheckupTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState(new Set());
  const [deleteNotice, setDeleteNotice] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    checkup_type_id: '',
    preferred_date: ''
  });

  useEffect(() => {
    loadWaitingList();
    loadPatients();
    loadCheckupTypes();
  }, []);

  const loadWaitingList = async () => {
    try {
      const response = await axios.get('/api/waiting-list');
      setWaitingList(response.data);
    } catch (error) {
      console.error('Error loading waiting list:', error);
    }
  };

  const loadPatients = async () => {
    try {
      const response = await axios.get('/api/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const loadCheckupTypes = async () => {
    try {
      const response = await axios.get('/api/checkup-types');
      setCheckupTypes(response.data);
    } catch (error) {
      console.error('Error loading checkup types:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/waiting-list', formData);
      setShowModal(false);
      setFormData({
        patient_id: '',
        checkup_type_id: '',
        preferred_date: ''
      });
      loadWaitingList();
      alert('Patient added to waiting list');
    } catch (error) {
      console.error('Error adding to waiting list:', error);
      alert('Error adding to waiting list');
    }
  };

  const toggleSelectForDelete = (waitingId) => {
    const newSelected = new Set(selectedForDelete);
    if (newSelected.has(waitingId)) {
      newSelected.delete(waitingId);
    } else {
      newSelected.add(waitingId);
    }
    setSelectedForDelete(newSelected);
  };

  const handleDeleteSelected = async () => {
    const count = selectedForDelete.size;
    setDeleteNotice({
      action: 'delete',
      count,
      onConfirm: async () => {
        try {
          for (const waitingId of selectedForDelete) {
            await axios.delete(`/api/waiting-list/${waitingId}`);
          }
          setDeleteNotice(null);
          setSelectedForDelete(new Set());
          loadWaitingList();
        } catch (error) {
          console.error('Error removing from waiting list:', error);
          alert('Error removing from waiting list');
        }
      },
      onCancel: () => {
        setDeleteNotice(null);
      }
    });
  };

  return (
    <div>
      <div className="header">
        <h2>Waiting List</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Add to Waiting List
          </button>
        </div>
      </div>

      {selectedForDelete.size > 0 && (
        <div className="delete-action-bar">
          <span>{selectedForDelete.size} patient(s) selected</span>
          <button className="btn btn-danger" onClick={handleDeleteSelected}>
            <Trash2 size={18} /> Delete Selected
          </button>
          <button className="btn btn-outline" onClick={() => setSelectedForDelete(new Set())}>
            Clear Selection
          </button>
        </div>
      )}

      <div className="card">
        <h3>
          <Clock size={24} />
          Current Waiting List
        </h3>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Patients on the waiting list will be automatically scheduled when an appointment slot becomes available.
        </p>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedForDelete.size === waitingList.length && waitingList.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedForDelete(new Set(waitingList.map(w => w.id)));
                      } else {
                        setSelectedForDelete(new Set());
                      }
                    }}
                  />
                </th>
                <th>Position</th>
                <th>Patient Name</th>
                <th>Contact</th>
                <th>Checkup Type</th>
                <th>Preferred Date</th>
                <th>Added On</th>
              </tr>
            </thead>
            <tbody>
              {waitingList.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    No patients in waiting list
                  </td>
                </tr>
              ) : (
                waitingList.map((item, index) => (
                  <tr key={item.id} className={selectedForDelete.has(item.id) ? 'row-selected' : ''}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedForDelete.has(item.id)}
                        onChange={() => toggleSelectForDelete(item.id)}
                      />
                    </td>
                    <td><strong>#{index + 1}</strong></td>
                    <td>{item.patient_name}</td>
                    <td>{item.contact_number}</td>
                    <td>{item.checkup_name}</td>
                    <td>{item.preferred_date ? new Date(item.preferred_date).toLocaleDateString() : 'Flexible'}</td>
                    <td>{new Date(item.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteNotice && deleteNotice.action === 'delete' && (
        <div className="delete-notice-overlay">
          <div className="delete-notice">
            <AlertCircle size={48} style={{ color: '#d32f2f', marginBottom: '16px' }} />
            <h3>Remove {deleteNotice.count} patient(s) from waiting list?</h3>
            <p>This action cannot be undone.</p>
            <div className="notice-actions">
              <button className="btn btn-danger" onClick={deleteNotice.onConfirm}>
                Confirm Delete
              </button>
              <button className="btn btn-outline" onClick={deleteNotice.onCancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add to Waiting List</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Patient *</label>
                <select
                  required
                  value={formData.patient_id}
                  onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                >
                  <option value="">Select Patient</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name} ({patient.patient_id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Checkup Type *</label>
                <select
                  required
                  value={formData.checkup_type_id}
                  onChange={(e) => setFormData({ ...formData, checkup_type_id: e.target.value })}
                >
                  <option value="">Select Checkup Type</option>
                  {checkupTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Preferred Date (Optional)</label>
                <input
                  type="date"
                  value={formData.preferred_date}
                  onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add to Waiting List
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WaitingList;
