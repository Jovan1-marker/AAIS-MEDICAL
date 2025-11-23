import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Trash2 } from 'lucide-react';
import axios from 'axios';

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [checkupTypes, setCheckupTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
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

  const cancelAppointment = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await axios.put(`/api/appointments/${id}`, { status: 'cancelled' });
        loadAppointments();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
      }
    }
  };

  const deleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await axios.delete(`/api/appointments/${id}`);
        loadAppointments();
        alert('Appointment deleted successfully');
      } catch (error) {
        console.error('Error deleting appointment:', error);
        alert('Error deleting appointment');
      }
    }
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

      <div className="card">
        <h3>
          <Calendar size={24} />
          Appointments for {new Date(filterDate).toLocaleDateString()}
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Contact</th>
                <th>Checkup Type</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Actions</th>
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
                  <tr key={appointment.id}>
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
                    <td style={{ display: 'flex', gap: '8px' }}>
                      {appointment.status === 'scheduled' && (
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '6px 12px', fontSize: '14px' }}
                          onClick={() => cancelAppointment(appointment.id)}
                        >
                          Cancel
                        </button>
                      )}
                      <button 
                        className="btn btn-sm btn-danger"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                        onClick={() => deleteAppointment(appointment.id)}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
