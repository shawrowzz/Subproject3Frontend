// src/context/AuthContext.jsx - FIXED
import React, { createContext, useState, useContext, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on initial load
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        clearAuthData();
      }
    }
    setLoading(false);
  }, []);

  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const login = async (username, password) => {
    try {
      console.log('Attempting login with:', { username, password });
      const response = await usersAPI.login({ username, password });
      console.log('Login response:', response);
      
      const userData = response.data;
      
      // Store token (username) and user data
      localStorage.setItem('token', username);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      toast.success('Login successful!');
      return { success: true, data: userData };
    } catch (error) {
      console.error('Login error details:', error);
      
      let errorMessage = 'Login failed. Please check your credentials.';
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        
        if (error.response.status === 401) {
          errorMessage = 'Invalid username or password';
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data) {
          errorMessage = error.response.data;
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received:', error.request);
        errorMessage = 'Cannot connect to server. Please try again later.';
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error setting up request:', error.message);
      }
      
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const register = async (username, email, password) => {
    try {
      console.log('Attempting registration with:', { username, email, password });
      const response = await usersAPI.register({ username, email, password });
      console.log('Register response:', response);
      
      const userData = response.data;
      
      // Auto login after registration
      localStorage.setItem('token', username);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      toast.success('Registration successful!');
      return { success: true, data: userData };
    } catch (error) {
      console.error('Registration error details:', error);
      
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        
        if (error.response.status === 409) {
          errorMessage = 'Username or email already exists';
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data) {
          errorMessage = error.response.data;
        }
      } else if (error.request) {
        console.error('No response received:', error.request);
        errorMessage = 'Cannot connect to server. Please try again later.';
      }
      
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    clearAuthData();
    setUser(null);
    toast.info('Logged out successfully');
  };

  const updateUserProfile = async (updatedData) => {
    try {
      const response = await usersAPI.updateProfile(user.userId, updatedData);
      const updatedUser = { ...user, ...response.data };
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
      return { success: true, data: updatedUser };
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error('Failed to update profile');
      return { success: false, error: 'Failed to update profile' };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUserProfile, // Added this method
    updateUser: (userData) => { // Keep for backward compatibility
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    },
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};