import React, {createContext, useState, useContext, useEffect} from "react";
import authService from "services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
  const [user, setUser] = useState(authService.getCurrentUser());
  // The access token is memory-only, so a returning user must get a fresh one from the cookie
  // before any protected request fires.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    authService.restoreSession().then((ok) => {
      if (!active) return;
      if (!ok) setUser(null);
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const login = (userObject) => {
    setUser(userObject);
  };
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    isLoggedIn: !!user,
    isLoading: !ready,
    login,
    logout,
  };
  if (!ready) return null;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
