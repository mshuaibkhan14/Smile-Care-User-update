import { useState } from 'react';
import { ConfigProvider } from 'antd';
import Login from './pages/Login';
import DoctorsDashboard from './pages/DoctorsDashboard';

const loadSavedAdmin = () => {
  try {
    const raw = localStorage.getItem('smilecare_admin_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [adminUser, setAdminUser] = useState(loadSavedAdmin);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#1eac6c' } }}>
      {adminUser ? (
        <DoctorsDashboard adminUser={adminUser} onLogout={() => setAdminUser(null)} />
      ) : (
        <Login onLoginSuccess={(user) => setAdminUser(user)} />
      )}
    </ConfigProvider>
  );
}
