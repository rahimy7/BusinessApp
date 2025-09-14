// Tipos de autenticación que coinciden con el backend
export interface AuthUser {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  level: 'global' | 'store' | 'tenant';
  storeId?: number;
  storeName?: string;
  permissions?: string[];
  department?: string;
  status: 'active' | 'inactive' | 'suspended';
}

export interface LoginRequest {
  username: string;
  password: string;
  storeId: number;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
  refreshToken?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Roles del sistema
export type UserRole = 
  | 'super_admin' 
  | 'system_admin'
  | 'store_owner' 
  | 'store_admin'
  | 'admin'
  | 'technician'
  | 'seller'
  | 'delivery'
  | 'support'
  | 'customer_service';

// Configuración de roles
export interface RoleConfig {
  label: string;
  level: 'global' | 'store' | 'tenant';
  color: string;
  description: string;
  permissions: string[];
}

export const ROLE_PERMISSIONS = {
  // Permisos para administradores de tienda
  store_admin: [
    'users.view',
    'users.create',
    'users.edit',
    'orders.view',
    'orders.assign',
    'orders.edit',
    'dashboard.view',
    'reports.view'
  ],
  store_owner: [
    'users.view',
    'users.create',
    'users.edit',
    'users.delete',
    'orders.view',
    'orders.assign',
    'orders.edit',
    'orders.delete',
    'dashboard.view',
    'reports.view',
    'settings.edit'
  ],
  // Permisos para técnicos
  technician: [
    'orders.view_own',
    'orders.update_status',
    'dashboard.view_own',
    'profile.edit'
  ]
} as const;