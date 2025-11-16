import React, { useState } from 'react';
import { 
  Home, Users, Calendar, FileText, Activity, 
  Clipboard, Clock, Bell, TrendingUp, Database 
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Patients from './components/Patients';
import Appointments from './components/Appointments';
import MedicalRecords from './components/MedicalRecords';
import Templates from './components/Templates';
import Checkups from './components/Checkups';
import WaitingList from './components/WaitingList';
import News from './components/News';
import DoctorSchedule from './components/DoctorSchedule';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'templates', label: 'Form Templates', icon: Clipboard },
    { id: 'checkups', label: 'Checkup Types', icon: Activity },
    { id: 'schedule', label: 'Doctor Schedule', icon: Clock },
    { id: 'waiting', label: 'Waiting List', icon: TrendingUp },
    { id: 'news', label: 'News & Announcements', icon: Bell },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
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
      case 'schedule':
        return <DoctorSchedule />;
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
          <img src="/generated-icon.png" alt="School Logo" className="logo-img" />
          <h1>MIMS</h1>
          <p>Medical Information Management System</p>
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
