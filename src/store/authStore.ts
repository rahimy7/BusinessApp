import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { apiClient, handleApiError } from '../services/api';
import { AuthUser, LoginRequest, ROLE_PERMISSIONS } from '../types/auth';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Acciones
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  clearError: () => void;
  checkPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
  isTechnician: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,

  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiClient.login(credentials);
      
      // Guardar en AsyncStorage
      await AsyncStorage.setItem('auth_token', response.token);
      await AsyncStorage.setItem('user_data', JSON.stringify(response.user));

      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
    } catch (error) {
      const errorMessage = handleApiError(error);
      set({
        error: errorMessage,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null
      });
      throw new Error(errorMessage);
    }
  },

  logout: async () => {
    set({ isLoading: true });
    
    try {
      await apiClient.logout();
    } catch (error) {
      console.warn('Error durante logout:', error);
    } finally {
      // Limpiar storage local
      await AsyncStorage.multiRemove(['auth_token', 'user_data']);
      
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    }
  },

  loadStoredAuth: async () => {
    set({ isLoading: true });
    
    try {
      const [token, userData] = await AsyncStorage.multiGet(['auth_token', 'user_data']);
      
      if (token[1] && userData[1]) {
        const user: AuthUser = JSON.parse(userData[1]);
        
        // Verificar que el token siga siendo válido
        try {
          const profile = await apiClient.getProfile();
          
          set({
            user: profile,
            token: token[1],
            isAuthenticated: true,
            isLoading: false
          });
        } catch (error) {
          // Token inválido, limpiar datos
          await AsyncStorage.multiRemove(['auth_token', 'user_data']);
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
      set({ isLoading: false });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  checkPermission: (permission: string): boolean => {
    const { user } = get();
    if (!user) return false;

    // Super admin tiene todos los permisos
    if (user.role === 'super_admin') return true;

    // Verificar permisos específicos del rol
    const rolePermissions = ROLE_PERMISSIONS[user.role as keyof typeof ROLE_PERMISSIONS];
    return rolePermissions?.includes(permission) || false;
  },

  isAdmin: (): boolean => {
    const { user } = get();
    return user?.role === 'store_admin' || 
           user?.role === 'store_owner' || 
           user?.role === 'admin' ||
           user?.role === 'super_admin' ||
           user?.role === 'system_admin';
  },

  isTechnician: (): boolean => {
    const { user } = get();
    return user?.role === 'technician';
  }
}));