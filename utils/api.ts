const API_BASE_URL = 'https://whatsappordermanager-production.up.railway.app/api';

export interface LoginCredentials {
  username: string;
  password: string;
  storeId?: number;
}

export interface User {
  id: number;
  username: string;
  role: string;
  storeId: number;
  name?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// API client for WhatsApp Order Manager endpoints
export const api = {
  // Login usando el endpoint /auth/login que ya funciona en web
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        storeId: credentials.storeId || 1, // Default store
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Login failed');
    }

    return { token: data.token, user: data.user };
  },

  // Validar token usando el endpoint /auth/me existente
  validateToken: async (token: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Token validation failed');
    }

    return response.json();
  },

  // Test de conexión
  healthCheck: async (): Promise<{ status: string }> => {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.json();
  },
};