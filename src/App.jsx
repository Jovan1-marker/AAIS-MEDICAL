import React, { useState, useEffect } from 'react';
import { 
  Home, Users, Calendar, FileText, Activity, 
  Clipboard, Clock, Bell, TrendingUp, LogOut, UserCheck, Copy, Check
} from 'lucide-react';
import axios from 'axios';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Patients from './components/Patients';
import Appointments from './components/Appointments';
import MedicalRecords from './components/MedicalRecords';
import Templates from './components/Templates';
import Checkups from './components/Checkups';
import WaitingList from './components/WaitingList';
import News from './components/News';
import DoctorSchedule from './components/DoctorSchedule';
import Personnel from './components/Personnel';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState({
    id: 1,
    full_name: 'Admin',
    username: 'admin',
    role: 'admin',
    email: 'admin@school.edu'
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('mims_user');
    const storedToken = localStorage.getItem('mims_token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = () => {
    localStorage.removeItem('mims_user');
    localStorage.removeItem('mims_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setShowLogoutModal(false);
  };

  const handleCopyCredential = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'schedule', label: 'Doctor Schedule', icon: Clock },
    { id: 'personnel', label: 'Personnel & Staff', icon: UserCheck },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'templates', label: 'Form Templates', icon: Clipboard },
    { id: 'checkups', label: 'Checkup Types', icon: Activity },
    { id: 'waiting', label: 'Waiting List', icon: TrendingUp },
    { id: 'news', label: 'News & Announcements', icon: Bell },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'schedule':
        return <DoctorSchedule />;
      case 'personnel':
        return <Personnel />;
      case 'patients':
        return <Patients />;
      case 'appointments':
        return <Appointments />;
      case 'records':
        return <MedicalRecords />;
      case 'templates':
        return <Templates />;
      case 'checkups':
        return <Checkups />;
      case 'waiting':
        return <WaitingList />;
      case 'news':
        return <News />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo-section">
          <img src="/school-logo.png" alt="Army's Integrated School Logo" className="logo-img" />
          <h1>MIMS</h1>
          <p>Medical Information Management System</p>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>
            Welcome, {user.full_name}
          </div>
        </div>
        <nav>
          <ul className="nav-menu">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="nav-item">
                  <a
                    className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                    onClick={() => setCurrentPage(item.id)}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
            <li className="nav-item" style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '20px' }}>
              <a className="nav-link" onClick={handleLogoutClick} style={{ cursor: 'pointer' }}>
                <LogOut size={20} />
                <span>Logout</span>
              </a>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="main-content">
        {renderPage()}
      </main>

      {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>📋 Login Credentials for Other Devices</h3>
              <button className="close-btn" onClick={() => setShowLogoutModal(false)}>&times;</button>
            </div>
            
            <div style={{ padding: '24px' }}>
              <p style={{ marginBottom: '20px', color: '#666' }}>
                Use these credentials to log in from another device or browser:
              </p>

              <div style={{ 
                background: 'var(--gray)', 
                padding: '16px', 
                borderRadius: '8px', 
                marginBottom: '16px',
                border: '2px solid var(--border)'
              }}>
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', color: '#999', fontWeight: '600', marginBottom: '6px' }}>Username</p>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <code style={{ 
                      flex: 1,
                      background: 'var(--white)',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontWeight: '600',
                      color: 'var(--dark-green)',
                      fontSize: '14px'
                    }}>admin</code>
                    <button
                      onClick={() => handleCopyCredential('admin', 'username')}
                      style={{
                        padding: '8px 12px',
                        background: 'var(--dark-green)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {copiedField === 'username' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <div>
                  <p style={{ fontSize: '12px', color: '#999', fontWeight: '600', marginBottom: '6px' }}>Password</p>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <code style={{ 
                      flex: 1,
                      background: 'var(--white)',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontWeight: '600',
                      color: 'var(--dark-green)',
                      fontSize: '14px'
                    }}>admin123</code>
                    <button
                      onClick={() => handleCopyCredential('admin123', 'password')}
                      style={{
                        padding: '8px 12px',
                        background: 'var(--dark-green)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {copiedField === 'password' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              <div style={{
                background: '#e3f2fd',
                padding: '12px',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#1565c0',
                marginBottom: '20px',
                border: '1px solid #90caf9'
              }}>
                ✅ Credentials copied to clipboard - paste them on your other device
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmLogout}
                  className="btn btn-primary"
                  style={{ flex: 1, background: '#d32f2f' }}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
