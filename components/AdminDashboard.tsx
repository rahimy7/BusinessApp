// components/AdminDashboard.tsx
import { Ionicons } from '@expo/vector-icons';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  const adminStats = [
    { icon: 'people', label: 'Empleados', value: '8', color: '#007AFF' },
    { icon: 'receipt-outline', label: 'Órdenes Hoy', value: '47', color: '#25D366' },
    { icon: 'cash', label: 'Ventas Hoy', value: '$8,240', color: '#34C759' },
    { icon: 'trending-up', label: 'Crecimiento', value: '+12%', color: '#FF9500' },
  ];

  const adminActions = [
    { icon: 'people-outline', title: 'Gestionar Empleados', subtitle: 'Añadir, editar roles' },
    { icon: 'settings-outline', title: 'Configuración WhatsApp', subtitle: 'Tokens, webhooks' },
    { icon: 'analytics-outline', title: 'Reportes Avanzados', subtitle: 'Métricas detalladas' },
    { icon: 'shield-checkmark', title: 'Permisos y Roles', subtitle: 'Control de acceso' },
    { icon: 'storefront-outline', title: 'Configurar Tienda', subtitle: 'Productos, catálogo' },
    { icon: 'notifications-outline', title: 'Notificaciones', subtitle: 'Alertas del sistema' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Admin Header */}
      <View style={styles.header}>
        <View style={styles.adminBadge}>
          <Ionicons name="shield-checkmark" size={16} color="#fff" />
          <Text style={styles.adminText}>Admin</Text>
        </View>
        <Text style={styles.greeting}>Panel de Control</Text>
        <Text style={styles.subtitle}>{user?.storeName}</Text>
      </View>

      {/* Admin Stats */}
      <View style={styles.statsContainer}>
        {adminStats.map((stat, index) => (
          <TouchableOpacity key={index} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
              <Ionicons name={stat.icon as any} size={20} color="white" />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Admin Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Administración</Text>
        
        {adminActions.map((action, index) => (
          <TouchableOpacity key={index} style={styles.actionCard}>
            <View style={styles.actionIcon}>
              <Ionicons name={action.icon as any} size={24} color="#007AFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Analytics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumen Rápido</Text>
        
        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsTitle}>Rendimiento Semanal</Text>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Órdenes completadas</Text>
            <Text style={styles.analyticsValue}>284</Text>
          </View>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Tiempo respuesta promedio</Text>
            <Text style={styles.analyticsValue}>2.3 min</Text>
          </View>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Satisfacción cliente</Text>
            <Text style={styles.analyticsValue}>94%</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 25,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  adminText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  analyticsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  analyticsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  analyticsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  analyticsLabel: {
    fontSize: 14,
    color: '#666',
  },
  analyticsValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});