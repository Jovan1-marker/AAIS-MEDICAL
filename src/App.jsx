import React, { useState, useEffect } from 'react';
import { 
  Home, Users, Calendar, FileText, Activity, 
  Clipboard, Clock, Bell, TrendingUp, LogOut, UserCheck, Key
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
import Credentials from './components/Credentials';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState({
    id: 1,
    full_name: 'Admin',
    username: 'admin',
    role: 'admin',
    email: 'admin@school.edu'
  });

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

  const handleLogout = () => {
    localStorage.removeItem('mims_user');
    localStorage.removeItem('mims_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const navigation = [
    { id: 'credentials', label: 'Login Credentials', icon: Key },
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
      case 'credentials':
        return <Credentials />;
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
              <a className="nav-link" onClick={handleLogout} style={{ cursor: 'pointer' }}>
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
    </div>
  );
}

export default App;
