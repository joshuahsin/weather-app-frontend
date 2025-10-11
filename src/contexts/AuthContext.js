import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/authAPI';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing user on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          const userData = await authAPI.verifyToken(token);
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth verification failed:', error);
        localStorage.removeItem('authToken');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      const { user: userData, token } = response;
      
      localStorage.setItem('authToken', token);
      setUser(userData);
      
      return userData;
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const signup = async (email, password, firstName, lastName) => {
    try {
      const response = await authAPI.signup(email, password, firstName, lastName);
      const { user: userData, token } = response;
      
      localStorage.setItem('authToken', token);
      setUser(userData);
      
      return userData;
    } catch (error) {
      throw new Error(error.message || 'Sign up failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  const resetPassword = async (email) => {
    try {
      await authAPI.resetPassword(email);
    } catch (error) {
      throw new Error(error.message || 'Password reset failed');
    }
  };

  const updateProfile = async (userData) => {
    try {
      const updatedUser = await authAPI.updateProfile(userData);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw new Error(error.message || 'Profile update failed');
    }
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    resetPassword,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
