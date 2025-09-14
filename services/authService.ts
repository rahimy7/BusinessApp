// services/authService.ts
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export interface MobileLoginRequest {
  username: string;
  password: string;
  companyId: string;
}

export interface AuthUser {
  id: number;
  username: string;
  name: string;
  email: string;
  role: 'store_admin' | 'employee' | 'technician';
  storeId: number;
  storeName?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

const API_BASE_URL = __DEV__ 
  ? 'http://10.0.0.3:5000' 
  : 'https://whatsappordermanager-production.up.railway.app';

export class AuthService {
  private static instance: AuthService;
  
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async login(credentials: MobileLoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        storeId: credentials.companyId
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Error de autenticación');
    }

    const data: LoginResponse = await response.json();
    await this.storeToken(data.token);
    await this.storeUser(data.user);
    return data;
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const token = await this.getToken();
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        if (response.status === 401) await this.logout();
        return null;
      }

      const user: AuthUser = await response.json();
      await this.storeUser(user);
      return user;
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    const user = await this.getStoredUser();
    return !!(token && user);
  }

  private async storeToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }

  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private async storeUser(user: AuthUser): Promise<void> {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  }

  async getStoredUser(): Promise<AuthUser | null> {
    try {
      const userJson = await SecureStore.getItemAsync(USER_KEY);
      return userJson ? JSON.parse(userJson) : null;
    } catch {
      return null;
    }
  }
}