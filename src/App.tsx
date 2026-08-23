import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { AppRouter } from './router/AppRouter';
import { ToastContainer } from 'react-toastify';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRouter />
      <ToastContainer position="top-right" autoClose={3000} />
    </AuthProvider>
  );
};

export default App;
