import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { AppRouter } from './router/AppRouter';
import { localLogout } from './features/auth/authSlice';

export const App: React.FC = () => {
  // Listen for global auth-logout events (e.g. from Axios interceptors)
  useEffect(() => {
    const handleLogout = () => {
      store.dispatch(localLogout());
    };
    window.addEventListener('auth-logout', handleLogout);
    return () => {
      window.removeEventListener('auth-logout', handleLogout);
    };
  }, []);

  return (
    <Provider store={store}>
      <AppRouter />
    </Provider>
  );
};

export default App;
