import { CircularProgress } from '@mui/material';
import { useState } from 'react';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { FirebaseSetupPage } from './pages/FirebaseSetupPage';
import { useAuth } from './hooks/useAuth';
import { hasFirebaseConfig } from './lib/firebase';

export const App = () => {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (!hasFirebaseConfig) {
    return <FirebaseSetupPage />;
  }

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-stone-50">
        <CircularProgress />
      </main>
    );
  }

  if (!user) {
    return <AuthPage mode={authMode} onModeChange={setAuthMode} />;
  }

  return <DashboardPage user={user} />;
};
