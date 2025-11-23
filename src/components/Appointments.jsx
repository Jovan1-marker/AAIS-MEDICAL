import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Trash2, AlertCircle } from 'lucide-react';
import axios from 'axios';

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [checkupTypes, setCheckupTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState(new Set());
  const [deleteNotice, setDeleteNotice] = useState(null);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    checkup_type_id: '',
    appointment_date: '',
    appointment_time: '',
    notes: ''
  });

  useEffect(() => {
    loadAppointments();
    loadPatients();
    loadDoctors();
    loadCheckupTypes();
  }, [filterDate]);

  const loadAppointments = async () => {
    try {
      const response = await axios.get(`/api/appointments?date=${filterDate}`);
      setAppointments(response.data);
    } catch (error) {
      console.error('Error loading appointments:', error);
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

  const loadDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error loading doctors:', error);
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
      await axios.post('/api/appointments', formData);
      setShowModal(false);
      setFormData({
        patient_id: '',
        doctor_id: '',
        checkup_type_id: '',
        appointment_date: '',
        appointment_time: '',
        notes: ''
      });
      loadAppointments();
    } catch (error) {
      console.error('Error adding appointment:', error);
      alert('Error adding appointment');
    }
  };

  const toggleSelectForDelete = (appointmentId) => {
    const newSelected = new Set(selectedForDelete);
    if (newSelected.has(appointmentId)) {
      newSelected.delete(appointmentId);
    } else {
      newSelected.add(appointmentId);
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
          for (const appointmentId of selectedForDelete) {
            await axios.delete(`/api/appointments/${appointmentId}`);
          }
          setDeleteNotice(null);
          setSelectedForDelete(new Set());
          loadAppointments();
        } catch (error) {
          console.error('Error deleting appointments:', error);
          alert('Error deleting appointments');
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
        <h2>Appointment Management</h2>
        <div className="header-actions">
          <input 
            type="date" 
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            style={{ padding: '10px', borderRadius: '8px', border: '2px solid var(--border)' }}
          />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            New Appointment
          </button>
        </div>
      </div>

      {selectedForDelete.size > 0 && (
        <div className="delete-action-bar">
          <span>{selectedForDelete.size} appointment(s) selected</span>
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
          <Calendar size={24} />
          Appointments for {new Date(filterDate).toLocaleDateString()}
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedForDelete.size === appointments.length && appointments.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedForDelete(new Set(appointments.map(a => a.id)));
                      } else {
                        setSelectedForDelete(new Set());
                      }
                    }}
                  />
                </th>
                <th>Time</th>
                <th>Patient</th>
                <th>Contact</th>
                <th>Checkup Type</th>
                <th>Doctor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    No appointments for this date
                  </td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr key={appointment.id} className={selectedForDelete.has(appointment.id) ? 'row-selected' : ''}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedForDelete.has(appointment.id)}
                        onChange={() => toggleSelectForDelete(appointment.id)}
                      />
                    </td>
                    <td>{appointment.appointment_time}</td>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.contact_number}</td>
                    <td>{appointment.checkup_name}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>
                      <span className={`badge badge-${
                        appointment.status === 'completed' ? 'success' :
                        appointment.status === 'scheduled' ? 'info' :
                        appointment.status === 'cancelled' ? 'danger' : 'warning'
                      }`}>
                        {appointment.status}
                      </span>
                    </td>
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
            <h3>Delete {deleteNotice.count} appointment(s)?</h3>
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
              <h3>Schedule New Appointment</h3>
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
                <label>Doctor *</label>
                <select
                  required
                  value={formData.doctor_id}
                  onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.full_name} - {doctor.specialization}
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
              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.appointment_date}
                    onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.appointment_time}
                    onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Schedule Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Appointments;
