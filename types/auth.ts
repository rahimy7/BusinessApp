// types/auth.ts
import { z } from 'zod';

// ✅ Schema de validación para login móvil
export const mobileLoginSchema = z.object({
  username: z
    .string()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .max(50, 'El usuario no puede exceder 50 caracteres'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña no puede exceder 100 caracteres'),
  companyId: z
    .string()
    .min(1, 'El ID de empresa es requerido')
    .regex(/^[a-zA-Z0-9_-]+$/, 'ID de empresa no válido')
});

export type MobileLoginRequest = z.infer<typeof mobileLoginSchema>;

// ✅ Usuario autenticado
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

// ✅ Respuesta del login
export interface LoginResponse {
  token: string;
  user: AuthUser;
}

// ✅ Configuración de la API
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:5000' 
    : 'https://whatsappordermanager-production.up.railway.app',
  ENDPOINTS: {
    LOGIN: '/login',
    ME: '/auth/me',
    REFRESH: '/auth/refresh'
  }
};

// ✅ Errores de autenticación
export enum AuthErrorType {
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export class AuthError extends Error {
  constructor(
    message: string,
    public type: AuthErrorType,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}