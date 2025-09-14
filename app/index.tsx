import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../src/store/authStore';

export default function IndexScreen() {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  // Si no está autenticado, redirigir a login
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  // Redirigir según el rol del usuario
  if (user?.role === 'technician') {
    return <Redirect href="/technician-dashboard" />;
  } 
  
  // Para administradores (store_admin, store_owner, admin, etc.)
  return <Redirect href="/admin-dashboard" />;
}