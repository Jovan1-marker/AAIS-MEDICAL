import React, { useState, useEffect } from 'react';
import { Plus, Upload, FileText, Trash2 } from 'lucide-react';
import axios from 'axios';

function MedicalRecords() {
  const [showModal, setShowModal] = useState(false);
  const [showOCRModal, setShowOCRModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const [formData, setFormData] = useState({
    patient_id: '',
    template_id: '',
    record_date: new Date().toISOString().split('T')[0],
    record_data: {},
    notes: ''
  });

  useEffect(() => {
    loadPatients();
    loadTemplates();
    loadRecords();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await axios.get('/api/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      const response = await axios.get('/api/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadRecords = async () => {
    try {
      const response = await axios.get('/api/medical-records');
      setRecords(response.data);
    } catch (error) {
      console.error('Error loading records:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/medical-records', {
        ...formData,
        doctor_id: 1
      });
      setShowModal(false);
      setFormData({
        patient_id: '',
        template_id: '',
        record_date: new Date().toISOString().split('T')[0],
        record_data: {},
        notes: ''
      });
      loadRecords();
      alert('Medical record added successfully');
    } catch (error) {
      console.error('Error adding medical record:', error);
      alert('Error adding medical record');
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (window.confirm('Are you sure you want to delete this medical record?')) {
      try {
        await axios.delete(`/api/medical-records/${recordId}`);
        loadRecords();
        alert('Medical record deleted successfully');
      } catch (error) {
        console.error('Error deleting record:', error);
        alert('Error deleting record');
      }
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a file');
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append('image', selectedFile);

    try {
      const response = await axios.post('/api/upload-image', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(response.data.message);
      setShowOCRModal(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image');
    }
  };

  const getPatientName = (patientId) => {
    const patient = patients.find(p => p.id == patientId);
    return patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown Patient';
  };

  const getTemplateName = (templateId) => {
    const template = templates.find(t => t.id == templateId);
    return template ? template.name : 'Unknown Template';
  };

  return (
    <div>
      <div className="header">
        <h2>Medical Records</h2>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => setShowOCRModal(true)}>
            <Upload size={20} />
            Upload Old Record (OCR)
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            New Record
          </button>
        </div>
      </div>

      <div className="card">
        <h3>
          <FileText size={24} />
          Digital Medical Records
        </h3>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Create new medical records using templates or upload old paper records to convert them to digital format.
        </p>
        
        {records.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <FileText size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No medical records yet. Create one to get started.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Record Type</th>
                  <th>Date</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{getPatientName(record.patient_id)}</td>
                    <td><span className="badge badge-info">{getTemplateName(record.template_id)}</span></td>
                    <td>{new Date(record.record_date).toLocaleDateString()}</td>
                    <td>{record.notes || '-'}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteRecord(record.id)}
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Create New Medical Record</h3>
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
                <label>Record Type (Template) *</label>
                <select
                  required
                  value={formData.template_id}
                  onChange={(e) => setFormData({ ...formData, template_id: e.target.value })}
                >
                  <option value="">Select Record Type</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} ({template.template_type})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Record Date *</label>
                <input
                  type="date"
                  required
                  value={formData.record_date}
                  onChange={(e) => setFormData({ ...formData, record_date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="4"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Enter medical notes and observations..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Medical Record
              </button>
            </form>
          </div>
        </div>
      )}

      {showOCRModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Upload Old Record (OCR)</h3>
              <button className="close-btn" onClick={() => setShowOCRModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleFileUpload}>
              <div className="upload-area" onClick={() => document.getElementById('file-input').click()} style={{ cursor: 'pointer' }}>
                <Upload size={48} style={{ color: 'var(--light-green)', marginBottom: '16px' }} />
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                  {selectedFile ? selectedFile.name : 'Click to upload image of old record'}
                </p>
                <p style={{ fontSize: '14px', color: '#666' }}>
                  Supports JPG, PNG formats
                </p>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  style={{ display: 'none' }}
                />
              </div>
              <p style={{ fontSize: '14px', color: '#666', marginTop: '16px' }}>
                Note: OCR (Optical Character Recognition) will convert the image to text. 
                OpenAI API configuration is required for this feature.
              </p>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', marginTop: '16px' }}
                disabled={!selectedFile}
              >
                Upload and Process
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalRecords;
