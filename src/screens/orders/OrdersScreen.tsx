// src/screens/orders/OrdersScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Plus,
  Eye,
  Edit,
  Package,
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Phone,
  Calendar,
  DollarSign,
} from 'lucide-react-native';
import { apiRequest } from '../../services/api';

interface Order {
  id: number;
  orderNumber?: string;
  customerId: number;
  customer?: {
    name: string;
    phone: string;
  };
  totalAmount: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  assignedUserId?: number;
  assignedUser?: {
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

const OrdersScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const queryClient = useQueryClient();

  // Consultas
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['/api/orders', searchTerm, selectedStatus],
    queryFn: () => apiRequest('GET', `/api/orders?search=${searchTerm}&status=${selectedStatus}`),
  });

  // Mutación para actualizar status de orden
  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => 
      apiRequest('PUT', `/api/orders/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      Alert.alert('Éxito', 'Estado de la orden actualizado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} color="#f59e0b" />;
      case 'confirmed':
        return <CheckCircle size={20} color="#3b82f6" />;
      case 'in_progress':
        return <Package size={20} color="#8b5cf6" />;
      case 'completed':
        return <CheckCircle size={20} color="#10b981" />;
      case 'cancelled':
        return <XCircle size={20} color="#ef4444" />;
      default:
        return <Clock size={20} color="#6b7280" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'confirmed':
        return 'Confirmada';
      case 'in_progress':
        return 'En Proceso';
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleUpdateStatus = (order: Order, newStatus: string) => {
    Alert.alert(
      'Confirmar cambio de estado',
      `¿Cambiar estado de la orden #${order.orderNumber || order.id} a "${getStatusText(newStatus)}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => updateOrderStatusMutation.mutate({ id: order.id, status: newStatus }),
        },
      ]
    );
  };

  const showStatusOptions = (order: Order) => {
    const statusOptions = [
      { key: 'pending', label: 'Pendiente' },
      { key: 'confirmed', label: 'Confirmada' },
      { key: 'in_progress', label: 'En Proceso' },
      { key: 'completed', label: 'Completada' },
      { key: 'cancelled', label: 'Cancelada' },
    ].filter(option => option.key !== order.status);

    Alert.alert(
      'Cambiar Estado',
      `Orden #${order.orderNumber || order.id}`,
      [
        ...statusOptions.map(option => ({
          text: option.label,
          onPress: () => handleUpdateStatus(order, option.key),
        })),
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const OrderCard = ({ order }: { order: Order }) => (
    <View className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-start justify-between mb-3">
        {/* Información principal */}
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <ShoppingCart size={18} color="#3b82f6" />
            <Text className="font-semibold text-gray-900 text-base ml-2">
              Orden #{order.orderNumber || order.id}
            </Text>
          </View>

          {/* Cliente */}
          {order.customer && (
            <View className="flex-row items-center mb-2">
              <User size={16} color="#6b7280" />
              <Text className="text-gray-700 text-sm ml-2">
                {order.customer.name}
              </Text>
              {order.customer.phone && (
                <>
                  <Phone size={14} color="#6b7280" className="ml-3" />
                  <Text className="text-gray-600 text-sm ml-1">
                    {order.customer.phone}
                  </Text>
                </>
              )}
            </View>
          )}

          {/* Monto total */}
          <View className="flex-row items-center mb-2">
            <DollarSign size={16} color="#10b981" />
            <Text className="font-bold text-green-600 text-base ml-2">
              ${parseFloat(order.totalAmount).toFixed(2)}
            </Text>
          </View>

          {/* Usuario asignado */}
          {order.assignedUser && (
            <View className="flex-row items-center mb-2">
              <User size={16} color="#8b5cf6" />
              <Text className="text-purple-700 text-sm ml-2">
                Asignado a: {order.assignedUser.name}
              </Text>
            </View>
          )}

          {/* Fecha */}
          <View className="flex-row items-center">
            <Calendar size={16} color="#6b7280" />
            <Text className="text-gray-500 text-sm ml-2">
              {new Date(order.createdAt).toLocaleDateString()} - {new Date(order.createdAt).toLocaleTimeString()}
            </Text>
          </View>
        </View>

        {/* Estado y acciones */}
        <View className="items-end">
          <TouchableOpacity
            onPress={() => showStatusOptions(order)}
            className={`px-3 py-2 rounded-full mb-3 ${getStatusColor(order.status)}`}
          >
            <View className="flex-row items-center">
              {getStatusIcon(order.status)}
              <Text className="text-xs font-medium ml-1">
                {getStatusText(order.status)}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setSelectedOrder(order);
              setShowDetailModal(true);
            }}
            className="p-2"
          >
            <Eye size={18} color="#3b82f6" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900">Órdenes</Text>
          <TouchableOpacity className="bg-blue-600 px-4 py-2 rounded-lg flex-row items-center">
            <Plus size={20} color="white" />
            <Text className="text-white font-medium ml-2">Nueva</Text>
          </TouchableOpacity>
        </View>

        {/* Búsqueda */}
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Search size={20} color="#6b7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Buscar órdenes..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      {/* Filtros por estado */}
      <View className="bg-white px-6 py-3 border-b border-gray-200">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedStatus('all')}
            className={`px-4 py-2 rounded-full mr-3 ${
              selectedStatus === 'all' ? 'bg-blue-600' : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm ${
              selectedStatus === 'all' ? 'text-white' : 'text-gray-700'
            }`}>
              Todas
            </Text>
          </TouchableOpacity>
          
          {['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-full mr-3 ${
                selectedStatus === status ? 'bg-blue-600' : 'bg-gray-100'
              }`}
            >
              <Text className={`text-sm ${
                selectedStatus === status ? 'text-white' : 'text-gray-700'
              }`}>
                {getStatusText(status)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Lista de órdenes */}
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <OrderCard order={item} />}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-12">
            <ShoppingCart size={64} color="#9ca3af" />
            <Text className="text-gray-500 text-lg mt-4">
              No se encontraron órdenes
            </Text>
            <Text className="text-gray-400 text-center mt-2">
              {searchTerm ? 'Intenta con otros términos de búsqueda' : 'No hay órdenes disponibles'}
            </Text>
          </View>
        )}
      />

      {/* Modal de detalles de orden */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView className="flex-1 bg-white">
          {/* Header del modal */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowDetailModal(false)}>
              <Text className="text-blue-600 font-medium">Cerrar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold">
              Orden #{selectedOrder?.orderNumber || selectedOrder?.id}
            </Text>
            <TouchableOpacity
              onPress={() => selectedOrder && showStatusOptions(selectedOrder)}
            >
              <Text className="text-blue-600 font-medium">Cambiar Estado</Text>
            </TouchableOpacity>
          </View>

          {/* Contenido del modal */}
          {selectedOrder && (
            <ScrollView className="flex-1 px-6 py-4">
              {/* Estado actual */}
              <View className="bg-gray-50 rounded-lg p-4 mb-6">
                <View className="flex-row items-center justify-center">
                  {getStatusIcon(selectedOrder.status)}
                  <Text className="text-lg font-semibold ml-2">
                    {getStatusText(selectedOrder.status)}
                  </Text>
                </View>
              </View>

              {/* Información del cliente */}
              <View className="mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-3">
                  Información del Cliente
                </Text>
                <View className="bg-white border border-gray-200 rounded-lg p-4">
                  <Text className="font-medium text-gray-900 mb-1">
                    {selectedOrder.customer?.name || 'N/A'}
                  </Text>
                  {selectedOrder.customer?.phone && (
                    <Text className="text-gray-600">
                      {selectedOrder.customer.phone}
                    </Text>
                  )}
                </View>
              </View>

              {/* Información de la orden */}
              <View className="mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-3">
                  Detalles de la Orden
                </Text>
                <View className="bg-white border border-gray-200 rounded-lg p-4">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-gray-600">Total:</Text>
                    <Text className="font-bold text-green-600 text-lg">
                      ${parseFloat(selectedOrder.totalAmount).toFixed(2)}
                    </Text>
                  </View>
                  
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-gray-600">Fecha de creación:</Text>
                    <Text className="text-gray-900">
                      {new Date(selectedOrder.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-gray-600">Última actualización:</Text>
                    <Text className="text-gray-900">
                      {new Date(selectedOrder.updatedAt).toLocaleDateString()}
                    </Text>
                  </View>

                  {selectedOrder.assignedUser && (
                    <View className="flex-row justify-between items-center">
                      <Text className="text-gray-600">Asignado a:</Text>
                      <Text className="text-purple-700 font-medium">
                        {selectedOrder.assignedUser.name}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Acciones rápidas */}
              <View className="mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-3">
                  Acciones Rápidas
                </Text>
                <View className="space-y-3">
                  {selectedOrder.status === 'pending' && (
                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder, 'confirmed')}
                      className="bg-blue-600 rounded-lg p-4 flex-row items-center justify-center"
                    >
                      <CheckCircle size={20} color="white" />
                      <Text className="text-white font-medium ml-2">
                        Confirmar Orden
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {selectedOrder.status === 'confirmed' && (
                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder, 'in_progress')}
                      className="bg-purple-600 rounded-lg p-4 flex-row items-center justify-center"
                    >
                      <Package size={20} color="white" />
                      <Text className="text-white font-medium ml-2">
                        Iniciar Proceso
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {selectedOrder.status === 'in_progress' && (
                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder, 'completed')}
                      className="bg-green-600 rounded-lg p-4 flex-row items-center justify-center"
                    >
                      <CheckCircle size={20} color="white" />
                      <Text className="text-white font-medium ml-2">
                        Marcar como Completada
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {!['completed', 'cancelled'].includes(selectedOrder.status) && (
                    <TouchableOpacity
                      onPress={() => handleUpdateStatus(selectedOrder, 'cancelled')}
                      className="bg-red-600 rounded-lg p-4 flex-row items-center justify-center"
                    >
                      <XCircle size={20} color="white" />
                      <Text className="text-white font-medium ml-2">
                        Cancelar Orden
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default OrdersScreen;