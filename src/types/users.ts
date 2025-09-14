// Tipos para usuarios que coinciden con el backend
export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: 'active' | 'inactive' | 'suspended';
  level: 'global' | 'store' | 'tenant';
  storeId?: number;
  storeName?: string;
  source: string;
  createdAt: string;
  lastLogin?: string;
  permissions?: string[];
  profileImage?: string;
  department?: string;
}

export interface UserResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  metadata: {
    source: string;
    storeId: number | null;
    level: string;
  };
}

export interface CreateUserRequest {
  name: string;
  email: string;
  username?: string;
  password?: string;
  phone?: string;
  role: string;
  level: 'global' | 'store' | 'tenant';
  storeId?: number;
  department?: string;
  permissions?: string[];
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  status?: 'active' | 'inactive' | 'suspended';
  department?: string;
  permissions?: string[];
}

export interface UserMetrics {
  totalGlobalUsers: number;
  totalStoreUsers: number;
  activeStoreUsers: number;
  totalUsers: number;
}

export interface VirtualStore {
  id: number;
  name: string;
  isActive: boolean;
  userCount: number;
  hasSchema: boolean;
}

// Departamentos disponibles
export const DEPARTMENTS = [
  { value: 'technical', label: 'Técnico' },
  { value: 'sales', label: 'Ventas' },
  { value: 'delivery', label: 'Entregas' },
  { value: 'support', label: 'Soporte' },
  { value: 'admin', label: 'Administrativo' }
] as const;

// Estados de usuario con colores para UI
export const USER_STATUS_CONFIG = {
  active: {
    label: 'Activo',
    color: '#28A745',
    backgroundColor: '#D4EDDA'
  },
  inactive: {
    label: 'Inactivo',
    color: '#6C757D',
    backgroundColor: '#E2E3E5'
  },
  suspended: {
    label: 'Suspendido',
    color: '#DC3545',
    backgroundColor: '#F8D7DA'
  }
} as const;