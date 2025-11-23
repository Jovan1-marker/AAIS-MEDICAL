import React, { useState, useEffect } from 'react';
import { Plus, FileText, Trash2 } from 'lucide-react';
import axios from 'axios';

function Templates() {
  const [templates, setTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template_type: '',
    fields: []
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await axios.get('/api/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/templates', formData);
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        template_type: '',
        fields: []
      });
      loadTemplates();
    } catch (error) {
      console.error('Error adding template:', error);
      alert('Error adding template');
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      try {
        await axios.delete(`/api/templates/${templateId}`);
        loadTemplates();
        alert('Template deleted successfully');
      } catch (error) {
        console.error('Error deleting template:', error);
        alert('Error deleting template');
      }
    }
  };

  const createPredefinedTemplate = async (type) => {
    let template = {};
    
    if (type === 'dental') {
      template = {
        name: 'Dental Checkup Form',
        description: 'Standard dental examination form',
        template_type: 'dental',
        fields: [
          { name: 'teeth_condition', type: 'text', label: 'Teeth Condition' },
          { name: 'gum_health', type: 'text', label: 'Gum Health' },
          { name: 'cavities', type: 'number', label: 'Number of Cavities' },
          { name: 'cleaning_needed', type: 'boolean', label: 'Cleaning Needed' },
          { name: 'recommendations', type: 'textarea', label: 'Recommendations' }
        ]
      };
    } else if (type === 'bmi') {
      template = {
        name: 'BMI Assessment Form',
        description: 'Body Mass Index and physical assessment',
        template_type: 'bmi',
        fields: [
          { name: 'height', type: 'number', label: 'Height (cm)' },
          { name: 'weight', type: 'number', label: 'Weight (kg)' },
          { name: 'bmi', type: 'number', label: 'BMI' },
          { name: 'blood_pressure', type: 'text', label: 'Blood Pressure' },
          { name: 'notes', type: 'textarea', label: 'Additional Notes' }
        ]
      };
    } else if (type === 'general') {
      template = {
        name: 'General Checkup Form',
        description: 'Standard general health checkup',
        template_type: 'general',
        fields: [
          { name: 'temperature', type: 'number', label: 'Temperature (°C)' },
          { name: 'blood_pressure', type: 'text', label: 'Blood Pressure' },
          { name: 'pulse_rate', type: 'number', label: 'Pulse Rate (bpm)' },
          { name: 'symptoms', type: 'textarea', label: 'Symptoms' },
          { name: 'diagnosis', type: 'textarea', label: 'Diagnosis' },
          { name: 'prescription', type: 'textarea', label: 'Prescription' }
        ]
      };
    }

    try {
      await axios.post('/api/templates', template);
      loadTemplates();
      alert(`${template.name} created successfully!`);
    } catch (error) {
      console.error('Error creating template:', error);
      alert('Error creating template');
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Form Templates</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Custom Template
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Quick Create Predefined Templates</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => createPredefinedTemplate('dental')}>
            <FileText size={18} />
            Dental Checkup
          </button>
          <button className="btn btn-secondary" onClick={() => createPredefinedTemplate('bmi')}>
            <FileText size={18} />
            BMI Assessment
          </button>
          <button className="btn btn-secondary" onClick={() => createPredefinedTemplate('general')}>
            <FileText size={18} />
            General Checkup
          </button>
        </div>
      </div>

      <div className="card">
        <h3>All Templates</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Template Name</th>
                <th>Type</th>
                <th>Description</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {templates.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                    No templates created yet. Use quick create buttons above to get started.
                  </td>
                </tr>
              ) : (
                templates.map((template) => (
                  <tr key={template.id}>
                    <td>{template.name}</td>
                    <td><span className="badge badge-info">{template.template_type}</span></td>
                    <td>{template.description}</td>
                    <td>{new Date(template.created_at).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteTemplate(template.id)}
                        style={{ padding: '6px 12px', fontSize: '14px' }}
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
              <h3>Create Custom Template</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Template Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Template Type *</label>
                <input
                  type="text"
                  required
                  value={formData.template_type}
                  onChange={(e) => setFormData({ ...formData, template_type: e.target.value })}
                  placeholder="e.g., dental, bmi, general"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Create Template
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Templates;
