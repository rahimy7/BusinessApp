// src/navigation/AppNavigator.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { 
  Home, 
  Users, 
  Package, 
  MessageSquare, 
  Settings,
  ShoppingCart,
  BarChart3,
  Bell
} from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import LoadingScreen from '../screens/LoadingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import UsersScreen from '../screens/users/UsersScreen';
import ProductsScreen from '../screens/products/ProductsScreen';
import OrdersScreen from '../screens/orders/OrdersScreen';
import MessagesScreen from '../screens/messages/MessagesScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator para el contenido principal
const MainTabNavigator = () => {
  const { user } = useAuth();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let IconComponent;

          switch (route.name) {
            case 'Dashboard':
              IconComponent = Home;
              break;
            case 'Users':
              IconComponent = Users;
              break;
            case 'Products':
              IconComponent = Package;
              break;
            case 'Orders':
              IconComponent = ShoppingCart;
              break;
            case 'Messages':
              IconComponent = MessageSquare;
              break;
            case 'Settings':
              IconComponent = Settings;
              break;
            default:
              IconComponent = Home;
          }

          return <IconComponent size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
        },
        headerStyle: {
          backgroundColor: '#3b82f6',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: 'Inicio' }}
      />
      
      {/* Usuarios - Solo para admins */}
      {(user?.role === 'admin' || user?.role === 'super_admin') && (
        <Tab.Screen 
          name="Users" 
          component={UsersScreen}
          options={{ title: 'Usuarios' }}
        />
      )}
      
      <Tab.Screen 
        name="Products" 
        component={ProductsScreen}
        options={{ title: 'Productos' }}
      />
      
      <Tab.Screen 
        name="Orders" 
        component={OrdersScreen}
        options={{ title: 'Órdenes' }}
      />
      
      <Tab.Screen 
        name="Messages" 
        component={MessagesScreen}
        options={{ title: 'Mensajes' }}
      />
      
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Configuración' }}
      />
    </Tab.Navigator>
  );
};

// Navegador principal de la aplicación
export const AppNavigator = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      {user ? (
        <>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen 
            name="Notifications" 
            component={NotificationsScreen}
            options={{ 
              headerShown: true,
              title: 'Notificaciones',
              headerStyle: { backgroundColor: '#3b82f6' },
              headerTintColor: '#ffffff',
            }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};