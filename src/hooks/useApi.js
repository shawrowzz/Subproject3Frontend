// src/hooks/useApi.js
import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';

const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const callApi = useCallback(async (apiCall, successMessage = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      if (successMessage) {
        toast.success(successMessage);
      }
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data || err.message || 'An error occurred';
      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const resetError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    callApi,
    resetError,
  };
};

export default useApi;