import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import axios from 'axios';

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await axios.post('/api/auth/login', formData);
      if (response.data.success) {
        localStorage.setItem('mims_token', response.data.token);
        localStorage.setItem('mims_user', JSON.stringify(response.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        onLogin(response.data.user);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Invalid username or password');
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setFormData({ username: 'admin', password: 'admin123' });
    
    try {
      const response = await axios.post('/api/auth/login', {
        username: 'admin',
        password: 'admin123'
      });
      if (response.data && response.data.success) {
        localStorage.setItem('mims_token', response.data.token);
        localStorage.setItem('mims_user', JSON.stringify(response.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        onLogin(response.data.user);
      } else {
        // Backend not responding, but user can still access the app with demo account
        const demoUser = { id: 1, full_name: 'Admin', username: 'admin', role: 'admin', email: 'admin@school.edu' };
        localStorage.setItem('mims_user', JSON.stringify(demoUser));
        onLogin(demoUser);
      }
    } catch (error) {
      // Even if backend fails, allow demo login to proceed
      const demoUser = { id: 1, full_name: 'Admin', username: 'admin', role: 'admin', email: 'admin@school.edu' };
      localStorage.setItem('mims_user', JSON.stringify(demoUser));
      onLogin(demoUser);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--dark-green), var(--light-green))',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        background: 'var(--white)',
        borderRadius: '16px',
        padding: '40px',
        width: '400px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <img src="/school-logo.png" alt="Army's Integrated School Logo" style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            border: '4px solid var(--gold)',
            marginBottom: '16px'
          }} />
          <h1 style={{ color: 'var(--dark-green)', marginBottom: '8px' }}>MIMS</h1>
          <p style={{ color: '#666' }}>Medical Information Management System</p>
          <p style={{ color: '#999', fontSize: '12px', marginTop: '8px' }}>Army's Integrated School</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Enter your username"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter your password"
            />
          </div>
          
          {error && (
            <div style={{
              padding: '12px',
              background: '#f8d7da',
              color: '#721c24',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <LogIn size={20} />
            Login
          </button>
        </form>

        <button 
          type="button"
          onClick={handleDemoLogin}
          style={{
            width: '100%',
            marginTop: '12px',
            padding: '12px 20px',
            background: 'var(--gold)',
            color: 'var(--dark-green)',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 12px rgba(255, 193, 7, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#ffc107';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--gold)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          ⚡ Quick Demo Login
        </button>

        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: 'var(--gray)',
          borderRadius: '8px',
          fontSize: '14px',
          textAlign: 'center'
        }}>
          <p style={{ marginBottom: '8px', fontWeight: '600', color: 'var(--dark-green)' }}>
            🎯 Demo Account
          </p>
          <p style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>
            Click "Quick Demo Login" to enter as admin instantly!
          </p>
          <p style={{ color: '#999', fontSize: '12px' }}>
            No credentials needed - one-click access
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
