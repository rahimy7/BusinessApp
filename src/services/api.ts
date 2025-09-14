import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { AuthUser, LoginRequest, LoginResponse } from '../types/auth';
import { AssignmentStats, CreateOrderRequest, Order, OrderMetrics, TechnicianOrderMetrics, UpdateOrderRequest } from '../types/orders';
import { CreateUserRequest, UpdateUserRequest, User, UserMetrics, UserResponse, VirtualStore } from '../types/users';

// Configuración de la API
const API_BASE_URL = 'http://localhost:5000/api'; // Cambiar por tu URL de producción

class ApiClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para añadir token automáticamente
    this.instance.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para manejar respuestas y errores
    this.instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expirado, limpiar storage y redirigir a login
          await AsyncStorage.multiRemove(['auth_token', 'user_data']);
        }
        return Promise.reject(error);
      }
    );
  }

  // ================================
  // MÉTODOS DE AUTENTICACIÓN
  // ================================

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response: AxiosResponse<LoginResponse> = await this.instance.post('/auth/login', credentials);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.instance.post('/auth/logout');
  }

  async getProfile(): Promise<AuthUser> {
    const response: AxiosResponse<AuthUser> = await this.instance.get('/auth/profile');
    return response.data;
  }

  // ================================
  // MÉTODOS DE ÓRDENES
  // ================================

  async getOrders(): Promise<Order[]> {
    const response: AxiosResponse<Order[]> = await this.instance.get('/orders');
    return response.data;
  }

  async getTechnicianOrders(): Promise<Order[]> {
    const response: AxiosResponse<Order[]> = await this.instance.get('/orders/technician');
    return response.data;
  }

  async getTechnicianOrdersByStatus(status: string): Promise<Order[]> {
    const response: AxiosResponse<Order[]> = await this.instance.get(`/orders/technician/status/${status}`);
    return response.data;
  }

  async createOrder(order: CreateOrderRequest): Promise<Order> {
    const response: AxiosResponse<Order> = await this.instance.post('/orders', order);
    return response.data;
  }

  async updateOrder(orderId: number, updates: UpdateOrderRequest): Promise<Order> {
    const response: AxiosResponse<Order> = await this.instance.put(`/orders/${orderId}`, updates);
    return response.data;
  }

  async deleteOrder(orderId: number): Promise<void> {
    await this.instance.delete(`/orders/${orderId}`);
  }

  async assignOrder(orderId: number, technicianId: number): Promise<Order> {
    const response: AxiosResponse<Order> = await this.instance.patch(`/orders/${orderId}/assign`, {
      technicianId
    });
    return response.data;
  }

  // ================================
  // MÉTODOS DE DASHBOARD Y MÉTRICAS
  // ================================

  async getDashboardMetrics(): Promise<OrderMetrics> {
    const response: AxiosResponse<OrderMetrics> = await this.instance.get('/dashboard/metrics');
    return response.data;
  }

  async getTechnicianMetrics(): Promise<TechnicianOrderMetrics> {
    const response: AxiosResponse<TechnicianOrderMetrics> = await this.instance.get('/dashboard/technician/metrics');
    return response.data;
  }

  async getAssignmentStats(): Promise<AssignmentStats> {
    const response: AxiosResponse<AssignmentStats> = await this.instance.get('/dashboard/assignment-stats');
    return response.data;
  }

  // ================================
  // MÉTODOS DE USUARIOS
  // ================================

  async getUsers(params?: { page?: number; limit?: number; role?: string }): Promise<UserResponse> {
    const response: AxiosResponse<UserResponse> = await this.instance.get('/users', { params });
    return response.data;
  }

  async createUser(user: CreateUserRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.instance.post('/users', user);
    return response.data;
  }

  async updateUser(userId: number, updates: UpdateUserRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.instance.put(`/users/${userId}`, updates);
    return response.data;
  }

  async deleteUser(userId: number): Promise<void> {
    await this.instance.delete(`/users/${userId}`);
  }

  async getUserMetrics(): Promise<UserMetrics> {
    const response: AxiosResponse<UserMetrics> = await this.instance.get('/users/metrics');
    return response.data;
  }

  async getVirtualStores(): Promise<VirtualStore[]> {
    const response: AxiosResponse<VirtualStore[]> = await this.instance.get('/stores');
    return response.data;
  }

  // ================================
  // MÉTODOS DE TÉCNICOS
  // ================================

  async getTechnicians(): Promise<User[]> {
    const response: AxiosResponse<UserResponse> = await this.instance.get('/users', {
      params: { role: 'technician' }
    });
    return response.data.users;
  }

  async updateTechnicianStatus(userId: number, status: string): Promise<User> {
    const response: AxiosResponse<User> = await this.instance.patch(`/users/${userId}/status`, {
      status
    });
    return response.data;
  }
}

// Instancia singleton del cliente API
export const apiClient = new ApiClient();

// Hook personalizado para manejar errores de API
export const handleApiError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'Ha ocurrido un error inesperado';
};