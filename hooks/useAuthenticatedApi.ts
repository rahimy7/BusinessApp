// hooks/useAuthenticatedApi.ts
import { useCallback, useState } from 'react';
import { AuthService } from '../src/services/authService';
import { API_CONFIG, AuthError, AuthErrorType } from '../types/auth';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAuthenticatedApi<T = any>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const authService = AuthService.getInstance();

  const request = useCallback(async (
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const url = `${API_CONFIG.BASE_URL}${endpoint}`;
      const response = await authService.authenticatedRequest(url, options);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setState({ data, loading: false, error: null });
      return data;
    } catch (error) {
      let errorMessage = 'Error desconocido';
      
      if (error instanceof AuthError) {
        if (error.type === AuthErrorType.TOKEN_EXPIRED) {
          errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
        } else {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, [authService]);

  const get = useCallback((endpoint: string) => {
    return request(endpoint, { method: 'GET' });
  }, [request]);

  const post = useCallback((endpoint: string, data: any) => {
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }, [request]);

  const put = useCallback((endpoint: string, data: any) => {
    return request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }, [request]);

  const del = useCallback((endpoint: string) => {
    return request(endpoint, { method: 'DELETE' });
  }, [request]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    request,
    get,
    post,
    put,
    delete: del,
    clearError,
  };
}