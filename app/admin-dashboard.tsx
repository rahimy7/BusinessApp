import { Order } from '@/src/types/orders';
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
  DataTable,
  FAB,
  IconButton,
  Modal,
  Paragraph,
  Portal,
  SegmentedButtons,
  TextInput,
  Title,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { apiClient } from '../src/services/api';
import { useAuthStore } from '../src/store/authStore';
import { ORDER_STATUS_CONFIG } from '../src/utils/constants';

export default function AdminDashboard() {
  const theme = useTheme();
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedView, setSelectedView] = useState('dashboard');
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    customerPhone: '',
    serviceType: '',
    description: '',
    priority: 'medium',
    totalAmount: '',
  });

  // Queries
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => apiClient.getDashboardMetrics(),
    refetchInterval: 30000,
  });

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => apiClient.getOrders(),
    refetchInterval: 15000,
  });

  const { data: technicians } = useQuery({
    queryKey: ['technicians'],
    queryFn: () => apiClient.getTechnicians(),
  });

  const { data: assignmentStats } = useQuery({
    queryKey: ['assignment-stats'],
    queryFn: () => apiClient.getAssignmentStats(),
  });

  // Mutations
  const createOrderMutation = useMutation({
    mutationFn: (orderData: any) => apiClient.createOrder(orderData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      setShowOrderModal(false);
      setNewOrder({
        customerName: '',
        customerPhone: '',
        serviceType: '',
        description: '',
        priority: 'medium',
        totalAmount: '',
      });
      Toast.show({
        type: 'success',
        text1: 'Orden creada',
        text2: 'La orden ha sido creada exitosamente',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Error al crear la orden',
      });
    },
  });

  const assignOrderMutation = useMutation({
    mutationFn: ({ orderId, technicianId }: { orderId: number; technicianId: number }) => 
      apiClient.assignOrder(orderId, technicianId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['assignment-stats'] });
      Toast.show({
        type: 'success',
        text1: 'Orden asignada',
        text2: 'La orden ha sido asignada al técnico',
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

  const handleCreateOrder = () => {
    if (!newOrder.customerName || !newOrder.serviceType || !newOrder.description) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Por favor completa todos los campos requeridos',
      });
      return;
    }
    createOrderMutation.mutate(newOrder);
  };

  const renderDashboardView = () => (
    <View>
      {/* Header */}
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerContent}>
            <View>
              <Title>Bienvenido, {user?.name}</Title>
              <Paragraph>{user?.role} - {user?.storeName}</Paragraph>
            </View>
            <IconButton icon="logout" onPress={handleLogout} />
          </View>
        </Card.Content>
      </Card>

      {/* Métricas principales */}
      <View style={styles.metricsContainer}>
        <Card style={[styles.metricCard, { backgroundColor: theme.colors.primaryContainer }]}>
          <Card.Content style={styles.metricContent}>
            <Title style={styles.metricNumber}>{metrics?.totalOrders || 0}</Title>
            <Paragraph>Total Órdenes</Paragraph>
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

      {/* Estadísticas de asignación */}
      {assignmentStats && (
        <Card style={styles.assignmentCard}>
          <Card.Content>
            <Title>Estadísticas de Asignación</Title>
            <View style={styles.statsRow}>
              <Paragraph>Órdenes asignadas: {assignmentStats.assignedOrders}</Paragraph>
              <Paragraph>Sin asignar: {assignmentStats.unassignedOrders}</Paragraph>
            </View>
            <Paragraph>Tasa de asignación: {assignmentStats.assignmentRate}%</Paragraph>
          </Card.Content>
        </Card>
      )}
    </View>
  );

  const renderOrdersView = () => (
    <View>
      <Card style={styles.ordersCard}>
        <Card.Content>
          <Title>Órdenes Recientes</Title>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Cliente</DataTable.Title>
              <DataTable.Title>Estado</DataTable.Title>
              <DataTable.Title>Técnico</DataTable.Title>
              <DataTable.Title>Acciones</DataTable.Title>
            </DataTable.Header>

            {orders?.slice(0, 10).map((order) => (
              <DataTable.Row key={order.id}>
                <DataTable.Cell>{order.customerName}</DataTable.Cell>
                <DataTable.Cell>
                  <Chip 
                    mode="outlined"
                    style={{ 
                      backgroundColor: ORDER_STATUS_CONFIG[order.status]?.backgroundColor 
                    }}
                  >
                    {ORDER_STATUS_CONFIG[order.status]?.label}
                  </Chip>
                </DataTable.Cell>
                <DataTable.Cell>
                  {order.assignedTechnicianName || 'Sin asignar'}
                </DataTable.Cell>
                <DataTable.Cell>
                  {!order.assignedTechnicianId && (
                    <Button 
                      mode="outlined" 
                      compact
                      onPress={() => showAssignDialog(order)}
                    >
                      Asignar
                    </Button>
                  )}
                </DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>
        </Card.Content>
      </Card>
    </View>
  );

const showAssignDialog = (order: Order) => {
    const buttons = technicians?.map(tech => ({
      text: tech.name,
      onPress: () => assignOrderMutation.mutate({
        orderId: order.id,
        technicianId: tech.id
      })
    })) || [];
    
    buttons.push({ text: 'Cancelar', onPress: () => {} });
    
    Alert.alert(
      'Asignar Técnico',
      `¿Asignar orden #${order.id} a un técnico?`,
      buttons
    );
  };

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
              { value: 'orders', label: 'Órdenes' },
            ]}
          />
        </View>

        {/* Contenido según la vista seleccionada */}
        {selectedView === 'dashboard' ? renderDashboardView() : renderOrdersView()}
      </ScrollView>

      {/* FAB para crear nueva orden */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowOrderModal(true)}
        label="Nueva Orden"
      />

      {/* Modal para crear orden */}
      <Portal>
        <Modal
          visible={showOrderModal}
          onDismiss={() => setShowOrderModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Title>Nueva Orden</Title>
          
          <TextInput
            label="Nombre del cliente *"
            value={newOrder.customerName}
            onChangeText={(text) => setNewOrder({ ...newOrder, customerName: text })}
            mode="outlined"
            style={styles.modalInput}
          />

          <TextInput
            label="Teléfono"
            value={newOrder.customerPhone}
            onChangeText={(text) => setNewOrder({ ...newOrder, customerPhone: text })}
            mode="outlined"
            style={styles.modalInput}
          />

          <TextInput
            label="Tipo de servicio *"
            value={newOrder.serviceType}
            onChangeText={(text) => setNewOrder({ ...newOrder, serviceType: text })}
            mode="outlined"
            style={styles.modalInput}
          />

          <TextInput
            label="Descripción *"
            value={newOrder.description}
            onChangeText={(text) => setNewOrder({ ...newOrder, description: text })}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.modalInput}
          />

          <TextInput
            label="Monto total"
            value={newOrder.totalAmount}
            onChangeText={(text) => setNewOrder({ ...newOrder, totalAmount: text })}
            mode="outlined"
            keyboardType="numeric"
            style={styles.modalInput}
          />

          <View style={styles.modalActions}>
            <Button onPress={() => setShowOrderModal(false)}>
              Cancelar
            </Button>
            <Button 
              mode="contained" 
              onPress={handleCreateOrder}
              loading={createOrderMutation.isPending}
            >
              Crear Orden
            </Button>
          </View>
        </Modal>
      </Portal>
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
  assignmentCard: {
    margin: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  ordersCard: {
    margin: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalInput: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
});