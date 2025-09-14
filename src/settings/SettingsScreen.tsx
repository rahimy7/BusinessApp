// src/screens/settings/SettingsScreen.tsx
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Settings,
  User,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';

const SettingsScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const SettingItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    onPress, 
    color = '#6b7280' 
  }: any) => (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100"
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="p-2 bg-gray-100 rounded-lg mr-3">
            <Icon size={20} color={color} />
          </View>
          <View className="flex-1">
            <Text className="font-medium text-gray-900">{title}</Text>
            {subtitle && (
              <Text className="text-gray-500 text-sm mt-1">{subtitle}</Text>
            )}
          </View>
        </View>
        <ChevronRight size={20} color="#9ca3af" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 py-4">
        {/* Información del usuario */}
        <View className="bg-white rounded-lg p-6 mb-6 shadow-sm border border-gray-100">
          <View className="items-center">
            <View className="w-20 h-20 bg-blue-600 rounded-full items-center justify-center mb-4">
              <User size={32} color="white" />
            </View>
            <Text className="text-xl font-bold text-gray-900">{user?.name}</Text>
            <Text className="text-gray-600">@{user?.username}</Text>
            <View className="bg-blue-100 px-3 py-1 rounded-full mt-2">
              <Text className="text-blue-800 text-sm font-medium">
                {user?.role === 'super_admin' ? 'Super Admin' :
                 user?.role === 'admin' ? 'Administrador' :
                 user?.role === 'support' ? 'Soporte' : 'Ventas'}
              </Text>
            </View>
          </View>
        </View>

        {/* Configuraciones */}
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Configuración
        </Text>

        <SettingItem
          icon={User}
          title="Perfil"
          subtitle="Editar información personal"
          onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}
          color="#3b82f6"
        />

        <SettingItem
          icon={Bell}
          title="Notificaciones"
          subtitle="Configurar alertas y avisos"
          onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}
          color="#f59e0b"
        />

        <SettingItem
          icon={Shield}
          title="Seguridad"
          subtitle="Cambiar contraseña y configuración de seguridad"
          onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}
          color="#10b981"
        />

        <SettingItem
          icon={HelpCircle}
          title="Ayuda y Soporte"
          subtitle="Centro de ayuda y contacto"
          onPress={() => Alert.alert('Próximamente', 'Funcionalidad en desarrollo')}
          color="#8b5cf6"
        />

        {/* Cerrar sesión */}
        <View className="mt-8">
          <SettingItem
            icon={LogOut}
            title="Cerrar Sesión"
            subtitle="Salir de la aplicación"
            onPress={handleLogout}
            color="#ef4444"
          />
        </View>

        {/* Información de la app */}
        <View className="mt-8 items-center">
          <Text className="text-gray-400 text-sm">
            Business App v1.0.0
          </Text>
          <Text className="text-gray-400 text-xs mt-1">
            © 2024 Tu Empresa
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;