// app/_layout.tsx - VERSIÓN SIMPLIFICADA SIN REACT-NAVIGATION
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useState } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

// Context para manejar el estado de autenticación
interface AuthContextType {
  isAuthenticated: boolean | null;
  setIsAuthenticated: (value: boolean) => void;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: null,
  setIsAuthenticated: () => {},
  checkAuthStatus: async () => {},
});

// Hook para usar el contexto de autenticación
export const useAuth = () => useContext(AuthContext);

// Provider de autenticación
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();
  const segments = useSegments();

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const user = await AsyncStorage.getItem('user');
      
      console.log('🔍 Checking auth status:', { hasToken: !!token, hasUser: !!user });
      
      if (token && user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    if (isAuthenticated === null) return; // Still loading

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    console.log('🚦 Auth navigation:', { 
      isAuthenticated, 
      inAuthGroup, 
      inTabsGroup, 
      segments 
    });

    if (isAuthenticated && inAuthGroup) {
      // Si está autenticado pero en páginas de auth, redirect a tabs
      console.log('✅ Authenticated, redirecting to tabs');
      router.replace('/(tabs)');
    } else if (!isAuthenticated && !inAuthGroup) {
      // Si no está autenticado y no está en auth, redirect a login
      console.log('❌ Not authenticated, redirecting to login');
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, segments]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated, checkAuthStatus }}>
      {children}
    </AuthContext.Provider>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </AuthProvider>
  );
}