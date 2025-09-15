// app/(tabs)/index.tsx
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  activeChats: number;
}

export default function DashboardScreen() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    activeChats: 0
  });
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadUserData();
    loadDashboardStats();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      // Datos de ejemplo - reemplazar con API real
      setStats({
        totalOrders: 45,
        pendingOrders: 12,
        completedOrders: 33,
        activeChats: 8
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión', 
          style: 'destructive', 
          onPress: async () => {
            await AsyncStorage.multiRemove(['token', 'user']);
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  const quickActions = [
    { 
      title: 'Nueva Orden', 
      icon: 'plus.circle', 
      color: '#4CAF50',
      onPress: () => router.push('/(tabs)/orders')
    },
    { 
      title: 'Chat WhatsApp', 
      icon: 'message', 
      color: '#25D366',
      onPress: () => router.push('/(tabs)/chat')
    },
    { 
      title: 'Reportes', 
      icon: 'chart.bar', 
      color: '#FF9800',
      onPress: () => console.log('Reports')
    },
    { 
      title: 'Configuración', 
      icon: 'gear', 
      color: '#9C27B0',
      onPress: () => router.push('/(tabs)/profile')
    }
  ];

  const statsCards = [
    { 
      title: 'Total Órdenes', 
      value: stats.totalOrders, 
      icon: 'doc.text', 
      color: '#2196F3' 
    },
    { 
      title: 'Pendientes', 
      value: stats.pendingOrders, 
      icon: 'clock', 
      color: '#FF9800' 
    },
    { 
      title: 'Completadas', 
      value: stats.completedOrders, 
      icon: 'checkmark.circle', 
      color: '#4CAF50' 
    },
    { 
      title: 'Chats Activos', 
      value: stats.activeChats, 
      icon: 'message.badge', 
      color: '#25D366' 
    }
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText type="title">Dashboard</ThemedText>
            <ThemedText style={styles.greeting}>
              Bienvenido, {user?.name || user?.username || 'Usuario'}
            </ThemedText>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <IconSymbol name="rectangle.portrait.and.arrow.right" size={24} color="#DC143C" />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          {statsCards.map((stat, index) => (
            <View key={index} style={[styles.statCard, { borderLeftColor: stat.color }]}>
              <View style={styles.statContent}>
                <View>
                  <ThemedText style={styles.statValue}>{stat.value}</ThemedText>
                  <ThemedText style={styles.statTitle}>{stat.title}</ThemedText>
                </View>
                <IconSymbol name={stat.icon} size={32} color={stat.color} />
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <ThemedText type="subtitle">Acciones Rápidas</ThemedText>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.actionCard}
                onPress={action.onPress}
              >
                <IconSymbol name={action.icon} size={28} color={action.color} />
                <ThemedText style={styles.actionText}>{action.title}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <ThemedText type="subtitle">Actividad Reciente</ThemedText>
          <View style={styles.activityCard}>
            <ThemedText>• Nueva orden recibida hace 5 minutos</ThemedText>
            <ThemedText>• Chat iniciado con cliente hace 15 minutos</ThemedText>
            <ThemedText>• Orden #ORD-001 completada hace 1 hora</ThemedText>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    color: '#666',
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  actionCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
  },
  activityCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    gap: 8,
  },
});