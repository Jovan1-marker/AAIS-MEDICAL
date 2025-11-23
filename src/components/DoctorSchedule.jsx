import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

function DoctorSchedule() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [doctorAvailability, setDoctorAvailability] = useState({});
  const [editData, setEditData] = useState({
    start_time: '09:00',
    end_time: '17:00',
    is_available: true,
    notes: ''
  });

  useEffect(() => {
    loadDoctors();
    const interval = setInterval(loadDoctors, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      loadAppointments();
      loadDoctorAvailability();
    }
  }, [selectedDoctor, currentMonth]);

  const loadDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
      if (response.data.length > 0 && !selectedDoctor) {
        setSelectedDoctor(response.data[0].id);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };

  const loadAppointments = async () => {
    try {
      const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString().split('T')[0];
      const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString().split('T')[0];
      
      const response = await axios.get(`/api/appointments?doctor_id=${selectedDoctor}&start_date=${monthStart}&end_date=${monthEnd}`);
      
      const grouped = {};
      response.data.forEach(appt => {
        if (!grouped[appt.appointment_date]) {
          grouped[appt.appointment_date] = [];
        }
        grouped[appt.appointment_date].push(appt);
      });
      
      setAppointments(grouped);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const loadDoctorAvailability = async () => {
    try {
      const response = await axios.get(`/api/doctor-availability/${selectedDoctor}`);
      const availability = {};
      response.data.forEach(av => {
        availability[av.date] = av;
      });
      setDoctorAvailability(availability);
    } catch (error) {
      console.error('Error loading availability:', error);
    }
  };

  const handleDateClick = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const existing = doctorAvailability[dateStr];
    
    setSelectedDate(dateStr);
    setEditData({
      start_time: existing?.start_time || '09:00',
      end_time: existing?.end_time || '17:00',
      is_available: existing?.is_available !== false ? true : false,
      notes: existing?.notes || ''
    });
    setShowEditModal(true);
  };

  const handleSaveAvailability = async () => {
    try {
      if (!selectedDate || !selectedDoctor) return;
      
      await axios.post('/api/doctor-availability', {
        doctor_id: selectedDoctor,
        date: selectedDate,
        start_time: editData.start_time,
        end_time: editData.end_time,
        is_available: editData.is_available,
        notes: editData.notes
      });

      setShowEditModal(false);
      loadDoctorAvailability();
      alert('Schedule updated successfully!');
    } catch (error) {
      console.error('Error saving availability:', error);
      alert('Error saving availability');
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
    }

    return days;
  };

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const calendarDays = generateCalendarDays();
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return appointments[dateStr] || [];
  };

  const getAvailabilityForDate = (date) => {
    if (!date) return null;
    const dateStr = date.toISOString().split('T')[0];
    return doctorAvailability[dateStr];
  };

  return (
    <div>
      <div className="header">
        <h2>Doctor Schedule</h2>
        <div className="header-actions">
          <select 
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            style={{ 
              padding: '10px 20px', 
              borderRadius: '8px', 
              border: '2px solid var(--dark-green)',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            {doctors.length > 0 ? (
              doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.full_name} {doctor.specialization ? `- ${doctor.specialization}` : ''}
                </option>
              ))
            ) : (
              <option value="">No doctors available</option>
            )}
          </select>
        </div>
      </div>

      {doctors.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            No doctors available. Please add doctors to the system first.
          </p>
        </div>
      ) : (
        <>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>
                <Calendar size={24} />
                Monthly Schedule - {monthName}
              </h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-outline" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
                  <ChevronLeft size={18} />
                </button>
                <button className="btn btn-outline" onClick={() => setCurrentMonth(new Date())}>
                  Today
                </button>
                <button className="btn btn-outline" onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(7, 1fr)', 
              gap: '8px',
              padding: '16px',
              background: 'var(--white)',
              borderRadius: '12px'
            }}>
              {dayLabels.map(day => (
                <div key={day} style={{ textAlign: 'center', fontWeight: '600', color: 'var(--dark-green)', padding: '12px' }}>
                  {day}
                </div>
              ))}

              {calendarDays.map((date, idx) => {
                const dayAppts = getAppointmentsForDate(date);
                const availability = getAvailabilityForDate(date);
                const isToday = date && new Date().toDateString() === date.toDateString();

                return (
                  <div
                    key={idx}
                    onClick={() => date && handleDateClick(date)}
                    style={{
                      minHeight: '100px',
                      padding: '8px',
                      borderRadius: '8px',
                      background: date ? (isToday ? '#e8f5e9' : 'var(--gray)') : 'transparent',
                      border: date ? '2px solid var(--border)' : 'none',
                      cursor: date ? 'pointer' : 'default',
                      transition: 'all 0.3s',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onMouseEnter={(e) => {
                      if (date) e.currentTarget.style.borderColor = 'var(--dark-green)';
                    }}
                    onMouseLeave={(e) => {
                      if (date) e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    {date && (
                      <>
                        <div style={{ 
                          fontSize: '14px', 
                          fontWeight: '600', 
                          color: 'var(--dark-green)',
                          marginBottom: '4px'
                        }}>
                          {date.getDate()}
                        </div>

                        {availability && (
                          <div style={{ 
                            fontSize: '10px', 
                            color: availability.is_available ? '#4caf50' : '#f44336',
                            fontWeight: '600',
                            marginBottom: '4px'
                          }}>
                            {availability.is_available ? '✓ Available' : '✗ Not Available'}
                          </div>
                        )}

                        {dayAppts.length > 0 && (
                          <div style={{ 
                            fontSize: '11px', 
                            color: '#666',
                            marginBottom: '4px'
                          }}>
                            {dayAppts.length} appt{dayAppts.length > 1 ? 's' : ''}
                          </div>
                        )}

                        <button 
                          style={{
                            position: 'absolute',
                            bottom: '4px',
                            right: '4px',
                            background: 'var(--dark-green)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDateClick(date);
                          }}
                        >
                          <Edit2 size={12} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3>Upcoming Appointments</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Patient</th>
                    <th>Checkup Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(appointments).flatMap(([date, appts]) =>
                    appts.map((appt) => (
                      <tr key={appt.id}>
                        <td>{new Date(date).toLocaleDateString()}</td>
                        <td>{appt.appointment_time}</td>
                        <td>{appt.patient_name}</td>
                        <td>{appt.checkup_name}</td>
                        <td>
                          <span className={`badge badge-${
                            appt.status === 'completed' ? 'success' :
                            appt.status === 'scheduled' ? 'info' :
                            appt.status === 'cancelled' ? 'danger' : 'warning'
                          }`}>
                            {appt.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                  {Object.keys(appointments).length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                        No appointments scheduled
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Edit Doctor Availability</h3>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>&times;</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSaveAvailability(); }}>
              <div className="form-group">
                <label>Date: {selectedDate}</label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={editData.start_time}
                    onChange={(e) => setEditData({ ...editData, start_time: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={editData.end_time}
                    onChange={(e) => setEditData({ ...editData, end_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={editData.is_available}
                    onChange={(e) => setEditData({ ...editData, is_available: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <span>Appointments Available</span>
                </label>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={editData.notes}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                  placeholder="e.g., Half day, On call, etc."
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Schedule
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorSchedule;
