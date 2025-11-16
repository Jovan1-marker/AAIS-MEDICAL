import React, { useState, useEffect } from 'react';
import { Users, Calendar, FileText, Clock } from 'lucide-react';
import axios from 'axios';

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    totalRecords: 0,
    waitingList: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const [patientsRes, appointmentsRes, waitingRes] = await Promise.all([
        axios.get('/api/patients'),
        axios.get(`/api/appointments?date=${today}`),
        axios.get('/api/waiting-list')
      ]);

      setStats({
        totalPatients: patientsRes.data.length,
        todayAppointments: appointmentsRes.data.length,
        totalRecords: 0,
        waitingList: waitingRes.data.length
      });

      setRecentAppointments(appointmentsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  return (
    <div>
      <div className="header">
        <h2>Dashboard</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Users size={32} style={{ marginBottom: '10px', opacity: 0.9 }} />
          <h4>Total Patients</h4>
          <div className="stat-value">{stats.totalPatients}</div>
        </div>
        <div className="stat-card">
          <Calendar size={32} style={{ marginBottom: '10px', opacity: 0.9 }} />
          <h4>Today's Appointments</h4>
          <div className="stat-value">{stats.todayAppointments}</div>
        </div>
        <div className="stat-card">
          <FileText size={32} style={{ marginBottom: '10px', opacity: 0.9 }} />
          <h4>Medical Records</h4>
          <div className="stat-value">{stats.totalRecords}</div>
        </div>
        <div className="stat-card">
          <Clock size={32} style={{ marginBottom: '10px', opacity: 0.9 }} />
          <h4>Waiting List</h4>
          <div className="stat-value">{stats.waitingList}</div>
        </div>
      </div>

      <div className="card">
        <h3>
          <Calendar size={24} />
          Today's Appointments
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Checkup Type</th>
                <th>Doctor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                    No appointments scheduled for today
                  </td>
                </tr>
              ) : (
                recentAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.appointment_time}</td>
                    <td>{appointment.patient_name}</td>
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
    </div>
  );
}

export default Dashboard;
