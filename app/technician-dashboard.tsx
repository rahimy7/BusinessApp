import { Order, OrderStatus, UpdateOrderRequest } from '@/src/types/orders';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  Card,
  Chip,
  FAB,
  IconButton,
  List,
  Paragraph,
  SegmentedButtons,
  Title,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { apiClient } from '../src/services/api';
import { useAuthStore } from '../src/store/authStore';
import { ORDER_STATUS_CONFIG } from '../src/utils/constants';

export default function TechnicianDashboard() {
  const theme = useTheme();
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedView, setSelectedView] = useState('dashboard');

  // Queries
  const { data: metrics } = useQuery({
    queryKey: ['technician-metrics'],
    queryFn: () => apiClient.getTechnicianMetrics(),
    refetchInterval: 30000,
  });

  const { data: orders } = useQuery({
    queryKey: ['technician-orders'],
    queryFn: () => apiClient.getTechnicianOrders(),
    refetchInterval: 15000,
  });

  // Mutations
  const updateOrderMutation = useMutation({
    mutationFn: ({ orderId, updates }: { orderId: number; updates: UpdateOrderRequest }) => 
      apiClient.updateOrder(orderId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technician-orders'] });
      queryClient.invalidateQueries({ queryKey: ['technician-metrics'] });
      Toast.show({
        type: 'success',
        text1: 'Orden actualizada',
        text2: 'El estado de la orden ha sido actualizado',
      });
    },
  });

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar Sesión', onPress: logout },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

 const updateOrderStatus = (orderId: number, newStatus: OrderStatus) => {
    const updates: UpdateOrderRequest = { status: newStatus };
    if (newStatus === 'completed') {
      updates.completedDate = new Date().toISOString();
    }
    updateOrderMutation.mutate({ orderId, updates });
  };

  const showStatusDialog = (order: Order) => {
   const statusOptions = [
  { label: 'Iniciar trabajo', status: 'in_progress' as OrderStatus },
  { label: 'Marcar completada', status: 'completed' as OrderStatus },
  { label: 'Poner en espera', status: 'on_hold' as OrderStatus },
];

   const buttons = statusOptions.map(option => ({
  text: option.label,
  onPress: () => updateOrderStatus(order.id, option.status)
}));

buttons.push({ text: 'Cancelar', onPress: () => {} });

Alert.alert(
  'Actualizar Estado',
  `Orden #${order.id} - ${order.customerName}`,
  buttons
);
  };

  const renderDashboardView = () => (
    <View>
      {/* Header */}
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerContent}>
            <View>
              <Title>Hola, {user?.name}</Title>
              <Paragraph>Técnico - {user?.storeName}</Paragraph>
            </View>
            <IconButton icon="logout" onPress={handleLogout} />
          </View>
        </Card.Content>
      </Card>

      {/* Métricas del técnico */}
      <View style={styles.metricsContainer}>
        <Card style={[styles.metricCard, { backgroundColor: theme.colors.primaryContainer }]}>
          <Card.Content style={styles.metricContent}>
            <Title style={styles.metricNumber}>{metrics?.ordersToday || 0}</Title>
            <Paragraph>Órdenes Hoy</Paragraph>
          </Card.Content>
        </Card>

        <Card style={[styles.metricCard, { backgroundColor: theme.colors.secondaryContainer }]}>
          <Card.Content style={styles.metricContent}>
            <Title style={styles.metricNumber}>{metrics?.pendingOrders || 0}</Title>
            <Paragraph>Pendientes</Paragraph>
          </Card.Content>
        </Card>

        <Card style={[styles.metricCard, { backgroundColor: '#E8F5E8' }]}>
          <Card.Content style={styles.metricContent}>
            <Title style={styles.metricNumber}>{metrics?.inProgressOrders || 0}</Title>
            <Paragraph>En Progreso</Paragraph>
          </Card.Content>
        </Card>

        <Card style={[styles.metricCard, { backgroundColor: '#F3E5F5' }]}>
          <Card.Content style={styles.metricContent}>
            <Title style={styles.metricNumber}>${metrics?.todayIncome || 0}</Title>
            <Paragraph>Ingresos Hoy</Paragraph>
          </Card.Content>
        </Card>
      </View>

      {/* Órdenes prioritarias */}
      <Card style={styles.priorityCard}>
        <Card.Content>
          <Title>Órdenes Prioritarias</Title>
          {orders?.filter(order => 
            ['assigned', 'in_progress'].includes(order.status) && 
            ['high', 'urgent'].includes(order.priority)
          ).slice(0, 3).map((order) => (
            <List.Item
              key={order.id}
              title={order.customerName}
              description={`${order.serviceType} - ${order.description}`}
              left={() => (
                <Chip 
                  mode="outlined"
                  style={{ 
                    backgroundColor: ORDER_STATUS_CONFIG[order.status]?.backgroundColor 
                  }}
                >
                  {ORDER_STATUS_CONFIG[order.status]?.label}
                </Chip>
              )}
              right={() => (
                <Button 
                  mode="outlined" 
                  compact
                  onPress={() => showStatusDialog(order)}
                >
                  Actualizar
                </Button>
              )}
            />
          ))}
        </Card.Content>
      </Card>
    </View>
  );

  const renderOrdersView = () => (
    <View>
      <Card style={styles.ordersCard}>
        <Card.Content>
          <Title>Mis Órdenes Asignadas</Title>
          
          {orders?.map((order) => (
            <Card key={order.id} style={styles.orderItem}>
              <Card.Content>
                <View style={styles.orderHeader}>
                  <Title style={styles.orderTitle}>#{order.id} - {order.customerName}</Title>
                  <Chip 
                    mode="outlined"
                    style={{ 
                      backgroundColor: ORDER_STATUS_CONFIG[order.status]?.backgroundColor 
                    }}
                  >
                    {ORDER_STATUS_CONFIG[order.status]?.label}
                  </Chip>
                </View>
                
                <Paragraph style={styles.orderService}>{order.serviceType}</Paragraph>
                <Paragraph>{order.description}</Paragraph>
                
                <View style={styles.orderDetails}>
                  <Paragraph>📞 {order.customerPhone}</Paragraph>
                  <Paragraph>💰 ${order.totalAmount}</Paragraph>
                </View>

                {order.address && (
                  <Paragraph>📍 {order.address}</Paragraph>
                )}

                <View style={styles.orderActions}>
                  {order.status !== 'completed' && (
                    <Button 
                      mode="contained"
                      onPress={() => showStatusDialog(order)}
                    >
                      Actualizar Estado
                    </Button>
                  )}
                  
                  {order.customerPhone && (
                    <Button 
                      mode="outlined"
                      onPress={() => {
                        // Aquí podrías integrar con WhatsApp o llamadas
                        Alert.alert('Contactar', `Llamar a ${order.customerPhone}?`);
                      }}
                    >
                      Contactar
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          ))}
        </Card.Content>
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Navegación por pestañas */}
        <View style={styles.tabContainer}>
          <SegmentedButtons
            value={selectedView}
            onValueChange={setSelectedView}
            buttons={[
              { value: 'dashboard', label: 'Dashboard' },
              { value: 'orders', label: 'Mis Órdenes' },
            ]}
          />
        </View>

        {/* Contenido según la vista seleccionada */}
        {selectedView === 'dashboard' ? renderDashboardView() : renderOrdersView()}
      </ScrollView>

      {/* FAB para actualizar */}
      <FAB
        icon="refresh"
        style={styles.fab}
        onPress={onRefresh}
        label="Actualizar"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabContainer: {
    padding: 16,
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  metricCard: {
    width: '48%',
    margin: 8,
  },
  metricContent: {
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  priorityCard: {
    margin: 16,
  },
  ordersCard: {
    margin: 16,
  },
  orderItem: {
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderTitle: {
    fontSize: 16,
    flex: 1,
  },
  orderService: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});