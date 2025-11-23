import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import axios from 'axios';

function DoctorSchedule() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedWeek, setSelectedWeek] = useState(getWeekDates());

  useEffect(() => {
    loadDoctors();
    // Reload doctors every 3 seconds to catch newly added doctors
    const interval = setInterval(loadDoctors, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      loadAppointments();
    }
  }, [selectedDoctor, selectedWeek]);

  function getWeekDates() {
    const today = new Date();
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  }

  const loadDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
      if (response.data.length > 0) {
        setSelectedDoctor(response.data[0].id);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };

  const loadAppointments = async () => {
    try {
      const allAppointments = await Promise.all(
        selectedWeek.map(date =>
          axios.get(`/api/appointments?date=${date}&doctor_id=${selectedDoctor}`)
        )
      );
      
      const grouped = {};
      allAppointments.forEach((res, index) => {
        grouped[selectedWeek[index]] = res.data;
      });
      
      setAppointments(grouped);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const getAppointmentsForDate = (date) => {
    return appointments[date] || [];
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
        <div className="card">
          <h3>
            <Calendar size={24} />
            Weekly Schedule Overview
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
            {selectedWeek.map((date) => {
              const dateObj = new Date(date);
              const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
              const dayNum = dateObj.getDate();
              const monthName = dateObj.toLocaleDateString('en-US', { month: 'short' });
              const dayAppointments = getAppointmentsForDate(date);
              
              return (
                <div 
                  key={date} 
                  style={{
                    background: 'var(--gray)',
                    borderRadius: '12px',
                    padding: '16px',
                    border: '2px solid var(--border)',
                    transition: 'all 0.3s'
                  }}
                >
                  <div style={{ 
                    textAlign: 'center', 
                    marginBottom: '12px',
                    paddingBottom: '12px',
                    borderBottom: '2px solid var(--gold)'
                  }}>
                    <div style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>{dayName}</div>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--dark-green)' }}>
                      {dayNum}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{monthName}</div>
                  </div>
                  
                  <div style={{ fontSize: '14px' }}>
                    {dayAppointments.length === 0 ? (
                      <div style={{ textAlign: 'center', color: '#999', padding: '12px 0' }}>
                        No appointments
                      </div>
                    ) : (
                      <div>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px',
                          marginBottom: '8px',
                          color: 'var(--dark-green)',
                          fontWeight: '600'
                        }}>
                          <Clock size={16} />
                          <span>{dayAppointments.length} appointments</span>
                        </div>
                        {dayAppointments.slice(0, 3).map((appt) => (
                          <div 
                            key={appt.id}
                            style={{
                              background: 'var(--white)',
                              padding: '8px',
                              borderRadius: '6px',
                              marginBottom: '6px',
                              fontSize: '12px'
                            }}
                          >
                            <div style={{ fontWeight: '600', color: 'var(--dark-green)' }}>
                              {appt.appointment_time}
                            </div>
                            <div style={{ color: '#666' }}>{appt.patient_name}</div>
                            <div style={{ fontSize: '11px', color: '#999' }}>{appt.checkup_name}</div>
                          </div>
                        ))}
                        {dayAppointments.length > 3 && (
                          <div style={{ textAlign: 'center', fontSize: '12px', color: '#666', marginTop: '8px' }}>
                            +{dayAppointments.length - 3} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
    </div>
  );
}

export default DoctorSchedule;
