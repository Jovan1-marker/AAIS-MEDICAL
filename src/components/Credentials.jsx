import React from 'react';
import { Key, Copy, Check } from 'lucide-react';

function Credentials() {
  const [copied, setCopied] = React.useState(null);

  const credentials = [
    {
      label: 'Username',
      value: 'admin',
      type: 'username'
    },
    {
      label: 'Password',
      value: 'admin123',
      type: 'password'
    },
    {
      label: 'Login URL',
      value: window.location.href.split('/').slice(0, 3).join('/'),
      type: 'url'
    }
  ];

  const handleCopy = (value, field) => {
    navigator.clipboard.writeText(value);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div>
      <div className="header">
        <h2>Login Credentials & Access Information</h2>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Use these credentials to access MIMS from any device. Bookmark this tab for quick access!
        </p>
      </div>

      <div className="card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Key size={24} />
          Admin Credentials
        </h3>
        
        <div style={{ marginTop: '24px' }}>
          {credentials.map((cred) => (
            <div key={cred.type} style={{
              background: 'var(--gray)',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              border: '2px solid var(--border)'
            }}>
              <div>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px', fontWeight: '600' }}>
                  {cred.label}
                </p>
                <p style={{ 
                  fontSize: '16px', 
                  fontWeight: '600', 
                  color: 'var(--dark-green)',
                  fontFamily: 'monospace',
                  wordBreak: 'break-all'
                }}>
                  {cred.value}
                </p>
              </div>
              <button
                onClick={() => handleCopy(cred.value, cred.type)}
                style={{
                  padding: '8px 12px',
                  background: 'var(--dark-green)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--dark-green)';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--dark-green)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                {copied === cred.type ? (
                  <>
                    <Check size={16} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>📋 Quick Access Instructions</h3>
        <div style={{ 
          background: '#f0f7ff', 
          padding: '16px', 
          borderRadius: '8px',
          border: '2px solid #4a90e2',
          lineHeight: '1.8'
        }}>
          <ol style={{ marginLeft: '20px', color: '#333' }}>
            <li><strong>Save this page</strong> by pressing <kbd>Ctrl+D</kbd> (Windows) or <kbd>Cmd+D</kbd> (Mac)</li>
            <li><strong>Copy the credentials</strong> above using the copy buttons</li>
            <li><strong>On another device:</strong> Open the login URL above and paste the credentials</li>
            <li><strong>Or use the demo login:</strong> Click "Quick Demo Login" button on the login page</li>
          </ol>
        </div>
      </div>

      <div className="card">
        <h3>🖥️ Multi-Device Access</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginTop: '16px'
        }}>
          <div style={{
            padding: '16px',
            background: 'var(--gray)',
            borderRadius: '8px',
            border: '2px solid var(--gold)',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '24px', marginBottom: '8px' }}>💻</p>
            <p style={{ fontWeight: '600', color: 'var(--dark-green)' }}>Desktop</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
              Use any browser on your computer
            </p>
          </div>
          <div style={{
            padding: '16px',
            background: 'var(--gray)',
            borderRadius: '8px',
            border: '2px solid var(--gold)',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '24px', marginBottom: '8px' }}>📱</p>
            <p style={{ fontWeight: '600', color: 'var(--dark-green)' }}>Mobile</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
              Open on phone using the same URL
            </p>
          </div>
          <div style={{
            padding: '16px',
            background: 'var(--gray)',
            borderRadius: '8px',
            border: '2px solid var(--gold)',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '24px', marginBottom: '8px' }}>⌚</p>
            <p style={{ fontWeight: '600', color: 'var(--dark-green)' }}>Tablet</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
              Works on any screen size
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ color: '#d32f2f', display: 'flex', alignItems: 'center', gap: '10px' }}>
          ⚠️ Security Note
        </h3>
        <p style={{ color: '#666', marginTop: '8px', lineHeight: '1.6' }}>
          These are demo credentials. In production, keep credentials secure and never share them publicly. 
          Change the password regularly and use strong authentication methods.
        </p>
      </div>
    </div>
  );
}

export default Credentials;
