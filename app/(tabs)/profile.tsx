// app/(tabs)/profile.tsx
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const [user, setUser] = useState({
    name: 'Juan Pérez',
    role: 'Administrador',
    email: 'juan@empresa.com',
    phone: '+1 (809) 555-0123',
    store: 'Tienda Principal'
  });

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar Sesión', style: 'destructive', onPress: () => {
          // Aquí implementar logout
          console.log('Logout');
        }}
      ]
    );
  };

  const menuItems = [
    { icon: 'gear', title: 'Configuración', onPress: () => console.log('Config') },
    { icon: 'bell', title: 'Notificaciones', onPress: () => console.log('Notifications') },
    { icon: 'questionmark.circle', title: 'Ayuda', onPress: () => console.log('Help') },
    { icon: 'info.circle', title: 'Acerca de', onPress: () => console.log('About') },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <IconSymbol name="person.fill" size={40} color="#007AFF" />
          </View>
          <ThemedText type="title">{user.name}</ThemedText>
          <ThemedText style={styles.role}>{user.role}</ThemedText>
        </View>

        {/* User Info */}
        <View style={styles.section}>
          <ThemedText type="subtitle">Información Personal</ThemedText>
          
          <View style={styles.infoItem}>
            <IconSymbol name="envelope" size={20} color="#666" />
            <ThemedText>{user.email}</ThemedText>
          </View>
          
          <View style={styles.infoItem}>
            <IconSymbol name="phone" size={20} color="#666" />
            <ThemedText>{user.phone}</ThemedText>
          </View>
          
          <View style={styles.infoItem}>
            <IconSymbol name="building.2" size={20} color="#666" />
            <ThemedText>{user.store}</ThemedText>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <ThemedText type="subtitle">Opciones</ThemedText>
          
          {menuItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress}>
              <IconSymbol name={item.icon} size={20} color="#007AFF" />
              <ThemedText style={styles.menuText}>{item.title}</ThemedText>
              <IconSymbol name="chevron.right" size={16} color="#666" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <IconSymbol name="rectangle.portrait.and.arrow.right" size={20} color="white" />
          <ThemedText style={styles.logoutText}>Cerrar Sesión</ThemedText>
        </TouchableOpacity>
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
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  role: {
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuText: {
    flex: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#DC143C',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
});