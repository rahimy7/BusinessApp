// src/screens/DashboardScreen.tsx
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { LineChart, PieChart } from 'react-native-chart-kit';
import {
  ShoppingCart,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  Bell,
  MessageSquare,
  AlertCircle,
} from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../services/api';

const screenWidth = Dimensions.get('window').width;

const DashboardScreen = () => {
  const { user } = useAuth();

  // Consultas para obtener datos del dashboard
  const { data: dashboardData, isLoading, refetch } = useQuery({
    queryKey: ['/api/dashboard'],
    queryFn: () => apiRequest('GET', '/api/dashboard'),
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ['/api/orders/recent'],
    queryFn: () => apiRequest('GET', '/api/orders?limit=5'),
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ['/api/notifications/unread'],
    queryFn: () => apiRequest('GET', '/api/notifications?unread=true&limit=3'),
  });

  // Datos para gráficos
  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#3b82f6',
    },
  };

  const StatCard = ({ title, value, icon: Icon, color, change }: any) => (
    <View className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex-1 mr-3 last:mr-0">
      <View className="flex-row items-center justify-between mb-2">
        <View className={`p-2 rounded-lg ${color}`}>
          <Icon size={20} color="white" />
        </View>
        {change && (
          <View className="flex-row items-center">
            <TrendingUp size={14} color="#10b981" />
            <Text className="text-green-600 text-xs ml-1">{change}%</Text>
          </View>
        )}
      </View>
      <Text className="text-2xl font-bold text-gray-900">{value}</Text>
      <Text className="text-gray-600 text-sm">{title}</Text>
    </View>
  );

  const NotificationItem = ({ notification }: any) => (
    <TouchableOpacity className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-start">
        <View className="p-2 bg-blue-100 rounded-lg mr-3">
          <Bell size={16} color="#3b82f6" />
        </View>
        <View className="flex-1">
          <Text className="font-medium text-gray-900 mb-1">
            {notification.title}
          </Text>
          <Text className="text-gray-600 text-sm">
            {notification.message}
          </Text>
          <Text className="text-gray-400 text-xs mt-1">
            {new Date(notification.createdAt).toLocaleTimeString()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const RecentOrderItem = ({ order }: any) => (
    <TouchableOpacity className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="font-medium text-gray-900">
            Orden #{order.orderNumber || order.id}
          </Text>
          <Text className="text-gray-600 text-sm">
            Cliente: {order.customer?.name}
          </Text>
          <Text className="text-gray-500 text-xs">
            {new Date(order.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-bold text-gray-900">
            ${parseFloat(order.totalAmount || 0).toFixed(2)}
          </Text>
          <View className={`px-2 py-1 rounded-full ${
            order.status === 'completed' ? 'bg-green-100' :
            order.status === 'pending' ? 'bg-yellow-100' :
            'bg-gray-100'
          }`}>
            <Text className={`text-xs ${
              order.status === 'completed' ? 'text-green-800' :
              order.status === 'pending' ? 'text-yellow-800' :
              'text-gray-800'
            }`}>
              {order.status}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        className="flex-1"
      >
        {/* Header */}
        <View className="bg-blue-600 px-6 py-4">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-white text-xl font-bold">
                ¡Hola, {user?.name}!
              </Text>
              <Text className="text-blue-100 text-sm">
                Bienvenido de vuelta
              </Text>
            </View>
            <TouchableOpacity className="p-2">
              <Bell size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View className="px-6 py-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Resumen General
          </Text>
          <View className="flex-row">
            <StatCard
              title="Órdenes Hoy"
              value={dashboardData?.ordersToday || 0}
              icon={ShoppingCart}
              color="bg-blue-600"
              change="12"
            />
            <StatCard
              title="Ventas"
              value={`${dashboardData?.salesTotal || 0}`}
              icon={DollarSign}
              color="bg-green-600"
              change="8"
            />
          </View>
          <View className="flex-row mt-3">
            <StatCard
              title="Productos"
              value={dashboardData?.totalProducts || 0}
              icon={Package}
              color="bg-purple-600"
            />
            <StatCard
              title="Clientes"
              value={dashboardData?.totalCustomers || 0}
              icon={Users}
              color="bg-orange-600"
              change="5"
            />
          </View>
        </View>

        {/* Gráfico de ventas */}
        {dashboardData?.salesChart && (
          <View className="px-6 py-4">
            <Text className="text-lg font-bold text-gray-900 mb-4">
              Ventas de la Semana
            </Text>
            <View className="bg-white rounded-lg p-4 shadow-sm">
              <LineChart
                data={{
                  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
                  datasets: [{
                    data: dashboardData.salesChart
                  }]
                }}
                width={screenWidth - 48}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={{
                  marginVertical: 8,
                  borderRadius: 16,
                }}
              />
            </View>
          </View>
        )}

        {/* Órdenes recientes */}
        <View className="px-6 py-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-gray-900">
              Órdenes Recientes
            </Text>
            <TouchableOpacity>
              <Text className="text-blue-600 text-sm font-medium">
                Ver todas
              </Text>
            </TouchableOpacity>
          </View>
          {recentOrders.map((order: any) => (
            <RecentOrderItem key={order.id} order={order} />
          ))}
        </View>

        {/* Notificaciones */}
        <View className="px-6 py-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-gray-900">
              Notificaciones
            </Text>
            <TouchableOpacity>
              <Text className="text-blue-600 text-sm font-medium">
                Ver todas
              </Text>
            </TouchableOpacity>
          </View>
          {notifications.length > 0 ? (
            notifications.map((notification: any) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))
          ) : (
            <View className="bg-white rounded-lg p-6 items-center shadow-sm">
              <AlertCircle size={48} color="#9ca3af" />
              <Text className="text-gray-500 mt-2">
                No hay notificaciones nuevas
              </Text>
            </View>
          )}
        </View>

        {/* Acciones rápidas */}
        <View className="px-6 py-4 pb-8">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Acciones Rápidas
          </Text>
          <View className="flex-row flex-wrap">
            <TouchableOpacity className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 w-1/2 pr-2 mb-3">
              <View className="items-center">
                <View className="p-3 bg-blue-100 rounded-lg mb-2">
                  <Package size={24} color="#3b82f6" />
                </View>
                <Text className="text-gray-900 font-medium text-center">
                  Agregar Producto
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 w-1/2 pl-2 mb-3">
              <View className="items-center">
                <View className="p-3 bg-green-100 rounded-lg mb-2">
                  <ShoppingCart size={24} color="#10b981" />
                </View>
                <Text className="text-gray-900 font-medium text-center">
                  Nueva Orden
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 w-1/2 pr-2">
              <View className="items-center">
                <View className="p-3 bg-purple-100 rounded-lg mb-2">
                  <Users size={24} color="#8b5cf6" />
                </View>
                <Text className="text-gray-900 font-medium text-center">
                  Gestionar Clientes
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 w-1/2 pl-2">
              <View className="items-center">
                <View className="p-3 bg-orange-100 rounded-lg mb-2">
                  <MessageSquare size={24} color="#f97316" />
                </View>
                <Text className="text-gray-900 font-medium text-center">
                  Mensajes
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardScreen;