import { useCallback, useEffect, useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Dashboard from './components/Dashboard.jsx';
import Toast from './components/Toast.jsx';
import { api } from './lib/api.js';
import './App.css';

const getSavedToken = () => {
  try {
    return window.sessionStorage.getItem('mern-auth-token');
  } catch {
    return null;
  }
};

function App() {
  const [token, setToken] = useState(getSavedToken);
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState('login');
  const [authLoading, setAuthLoading] = useState(Boolean(getSavedToken()));
  const [profileLoading, setProfileLoading] = useState(false);
  const [healthLoading, setHealthLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');
  const [toast, setToast] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const saveToken = useCallback((newToken) => {
    try {
      window.sessionStorage.setItem('mern-auth-token', newToken);
    } catch {
      // The in-memory session still works when browser storage is unavailable.
    }
    setToken(newToken);
  }, []);

  const clearSession = useCallback(() => {
    try {
      window.sessionStorage.removeItem('mern-auth-token');
    } catch {
      // Clearing the in-memory session is enough if browser storage is unavailable.
    }
    setToken(null);
    setUser(null);
    setScreen('login');
  }, []);

  const refreshProfile = useCallback(
    async (currentToken = token, showMessage = true) => {
      if (!currentToken) return;

      setProfileLoading(true);
      try {
        const result = await api.getProfile(currentToken);
        setUser(result.user);
        if (showMessage) notify('Your secure profile is up to date.');
      } catch (error) {
        if (error.status === 401) {
          clearSession();
          notify('Your session expired. Please sign in again.', 'error');
        } else {
          notify(error.message || 'Could not refresh your profile.', 'error');
        }
      } finally {
        setProfileLoading(false);
      }
    },
    [clearSession, notify, token],
  );

  const refreshHealth = useCallback(async (showMessage = true) => {
    if (showMessage) setHealthLoading(true);
    try {
      const result = await api.getHealth();
      const nextStatus = result.database === 'connected' ? 'connected' : 'disconnected';
      setApiStatus(nextStatus);
      if (showMessage) {
        notify(
          nextStatus === 'connected'
            ? 'Backend and database are connected.'
            : 'Backend is running, but the database is disconnected.',
          nextStatus === 'connected' ? 'success' : 'error',
        );
      }
    } catch (error) {
      setApiStatus('offline');
      if (showMessage) notify(error.message || 'The backend could not be reached.', 'error');
    } finally {
      if (showMessage) setHealthLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let isCurrent = true;

    api
      .getHealth()
      .then((result) => {
        if (isCurrent) setApiStatus(result.database === 'connected' ? 'connected' : 'disconnected');
      })
      .catch(() => {
        if (isCurrent) setApiStatus('offline');
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let isCurrent = true;

    api
      .getProfile(token)
      .then((result) => {
        if (!isCurrent) return;
        setUser(result.user);
        setScreen('dashboard');
      })
      .catch(() => {
        if (!isCurrent) return;
        clearSession();
      })
      .finally(() => {
        if (isCurrent) setAuthLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [clearSession, token]);

  async function handleLogin(credentials) {
    const result = await api.login(credentials);
    const profile = await api.getProfile(result.token);
    saveToken(result.token);
    setUser(profile.user);
    setScreen('dashboard');
    notify('Welcome back. You are signed in.');
  }

  async function handleRegister(credentials) {
    await api.register(credentials);
    setScreen('login');
    notify('Your account is ready. Sign in to continue.');
  }

  function handleLogout() {
    clearSession();
    setLogoutDialogOpen(false);
    notify('You have signed out.');
  }

  if (authLoading) {
    return (
      <main className="boot-screen" aria-live="polite">
        <div className="boot-mark" aria-hidden="true">O</div>
        <span className="boot-spinner" aria-hidden="true" />
        <p>Opening your workspace…</p>
      </main>
    );
  }

  return (
    <>
      {token && user ? (
        <Dashboard
          user={user}
          apiStatus={apiStatus}
          healthLoading={healthLoading}
          profileLoading={profileLoading}
          onRefreshHealth={() => refreshHealth(true)}
          onRefreshProfile={() => refreshProfile(token)}
          onCopyEmail={async () => {
            try {
              await navigator.clipboard.writeText(user.email);
              notify('Email address copied.');
            } catch {
              notify('Clipboard access is not available in this browser.', 'error');
            }
          }}
          onLogout={() => setLogoutDialogOpen(true)}
        />
      ) : (
        <AuthScreen
          mode={screen}
          onModeChange={setScreen}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onNotify={notify}
          apiStatus={apiStatus}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ConfirmDialog
        open={logoutDialogOpen}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}

export default App;
