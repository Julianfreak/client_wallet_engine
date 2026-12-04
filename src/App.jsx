import { useEffect, useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import DashboardLayout from './layouts/DashboardLayouts';
import ProfileView from './views/ProfileView';
import DashboardView from './views/DashboardViews';
import TransactionsView from './views/TransactionsViews';
import { clearSession, hasSession } from './services/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(hasSession);
  const [currentView, setCurrentView] = useState('login');
  const [activeView, setActiveView] = useState('dashboard');

  useEffect(() => {
    const handleSessionExpired = () => {
      setIsAuthenticated(false);
      setActiveView('dashboard');
    };

    window.addEventListener('wallet:session-expired', handleSessionExpired);
    return () => window.removeEventListener('wallet:session-expired', handleSessionExpired);
  }, []);

  const handleLogout = () => {
    clearSession();
    setIsAuthenticated(false);
    setActiveView('dashboard');
  };

  if (!isAuthenticated) {
    return (
      <div>
        {currentView === 'login' ? (
          <Login 
            onLoginSuccess={() => setIsAuthenticated(true)}
            onSwitchToRegister={() => setCurrentView('register')} />
        ) : (
          <Register onSwitchToLogin={() => setCurrentView('login')} />
        )}
      </div>
    );
  }

  return (
    <DashboardLayout 
      activeView={activeView} 
      setActiveView={setActiveView} 
      onLogout={handleLogout}
    >
      {activeView === 'dashboard' && <DashboardView />}
      {activeView === 'transactions' && <TransactionsView />}
      {activeView === 'profile' && <ProfileView onAccountDeleted={handleLogout} />}
    </DashboardLayout>
  );
}