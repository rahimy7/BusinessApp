// src/services/api.ts
import axios, { AxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Configurar la URL base de tu servidor
const BASE_URL = __DEV__ 
  ? 'http://localhost:3000' // Para desarrollo
  : 'https://tu-servidor-produccion.com'; // Para producción

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Interceptor para agregar el token de autenticación
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado, limpiar almacenamiento y redirigir al login
      await SecureStore.deleteItemAsync('authToken');
      // Aquí podrías usar un navigation service o context para redirigir
    }
    return Promise.reject(error);
  }
);

export const apiRequest = async (
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  data?: any,
  config?: AxiosRequestConfig
) => {
  try {
    const response = await api({
      method,
      url: endpoint,
      data,
      ...config,
    });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Error del servidor');
    } else if (error.request) {
      throw new Error('Error de conexión');
    } else {
      throw new Error('Error desconocido');
    }
  }
};

export default api;