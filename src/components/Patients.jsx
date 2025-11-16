import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye } from 'lucide-react';
import axios from 'axios';

function Patients() {
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    contact_number: '',
    email: '',
    address: '',
    emergency_contact: '',
    emergency_number: ''
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await axios.get('/api/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/patients', formData);
      setShowModal(false);
      setFormData({
        patient_id: '',
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: '',
        contact_number: '',
        email: '',
        address: '',
        emergency_contact: '',
        emergency_number: ''
      });
      loadPatients();
    } catch (error) {
      console.error('Error adding patient:', error);
      alert('Error adding patient. Patient ID may already exist.');
    }
  };

  const viewPatientDetails = async (patientId) => {
    try {
      const response = await axios.get(`/api/patients/${patientId}`);
      setSelectedPatient(response.data);
    } catch (error) {
      console.error('Error loading patient details:', error);
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Patient Management</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Add New Patient
          </button>
        </div>
      </div>

      <div className="card">
        <h3>All Patients</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Date of Birth</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.patient_id}</td>
                  <td>{patient.first_name} {patient.last_name}</td>
                  <td>{new Date(patient.date_of_birth).toLocaleDateString()}</td>
                  <td>{patient.contact_number}</td>
                  <td>{patient.email}</td>
                  <td>
                    <button 
                      className="btn btn-outline" 
                      style={{ padding: '6px 12px', fontSize: '14px' }}
                      onClick={() => viewPatientDetails(patient.id)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Patient</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.patient_id}
                    onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Contact Number</label>
                  <input
                    type="tel"
                    value={formData.contact_number}
                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  rows="2"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Emergency Contact Name</label>
                  <input
                    type="text"
                    value={formData.emergency_contact}
                    onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Emergency Contact Number</label>
                  <input
                    type="tel"
                    value={formData.emergency_number}
                    onChange={(e) => setFormData({ ...formData, emergency_number: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add Patient
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedPatient && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Patient Details</h3>
              <button className="close-btn" onClick={() => setSelectedPatient(null)}>&times;</button>
            </div>
            <div>
              <h4 style={{ color: 'var(--dark-green)', marginBottom: '16px' }}>Personal Information</h4>
              <p><strong>Name:</strong> {selectedPatient.patient?.first_name} {selectedPatient.patient?.last_name}</p>
              <p><strong>Patient ID:</strong> {selectedPatient.patient?.patient_id}</p>
              <p><strong>Contact:</strong> {selectedPatient.patient?.contact_number}</p>
              
              <h4 style={{ color: 'var(--dark-green)', marginTop: '24px', marginBottom: '16px' }}>Medical History</h4>
              {selectedPatient.records?.length === 0 ? (
                <p>No medical records found</p>
              ) : (
                <div>
                  {selectedPatient.records?.map((record) => (
                    <div key={record.id} style={{ padding: '12px', background: 'var(--gray)', marginBottom: '12px', borderRadius: '8px' }}>
                      <p><strong>Date:</strong> {new Date(record.record_date).toLocaleDateString()}</p>
                      <p><strong>Template:</strong> {record.template_name}</p>
                      <p><strong>Doctor:</strong> {record.doctor_name}</p>
                      {record.notes && <p><strong>Notes:</strong> {record.notes}</p>}
                    </div>
                  ))}
                </div>
              )}

              <h4 style={{ color: 'var(--dark-green)', marginTop: '24px', marginBottom: '16px' }}>Appointments</h4>
              {selectedPatient.appointments?.length === 0 ? (
                <p>No appointments found</p>
              ) : (
                <div>
                  {selectedPatient.appointments?.slice(0, 5).map((appt) => (
                    <div key={appt.id} style={{ padding: '12px', background: 'var(--gray)', marginBottom: '12px', borderRadius: '8px' }}>
                      <p><strong>Date:</strong> {new Date(appt.appointment_date).toLocaleDateString()} at {appt.appointment_time}</p>
                      <p><strong>Type:</strong> {appt.checkup_name}</p>
                      <p><strong>Status:</strong> {appt.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Patients;
