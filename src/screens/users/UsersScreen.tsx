// src/screens/users/UsersScreen.tsx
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
  Edit,
  Trash2,
  Users,
  UserCheck,
  UserX,
  Shield,
  Crown,
  User,
} from 'lucide-react-native';
import { apiRequest } from '../../services/api';

interface User {
  id: number;
  username: string;
  name: string;
  role: 'super_admin' | 'admin' | 'support' | 'sales';
  status: 'active' | 'inactive' | 'suspended';
  storeId?: number;
  phone?: string;
  lastLogin?: string;
  createdAt: string;
}

const UsersScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    username: '',
    name: '',
    password: '',
    role: 'sales' as const,
    phone: '',
  });

  const queryClient = useQueryClient();

  // Consultas
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['/api/users', searchTerm, selectedRole],
    queryFn: () => apiRequest('GET', `/api/users?search=${searchTerm}&role=${selectedRole}`),
  });

  // Mutaciones
  const createUserMutation = useMutation({
    mutationFn: (userData: any) => apiRequest('POST', '/api/users', userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setShowAddModal(false);
      resetForm();
      Alert.alert('Éxito', 'Usuario creado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest('PUT', `/api/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setEditingUser(null);
      setShowAddModal(false);
      resetForm();
      Alert.alert('Éxito', 'Usuario actualizado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: number) => apiRequest('DELETE', `/api/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      Alert.alert('Éxito', 'Usuario eliminado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const resetForm = () => {
    setNewUser({
      username: '',
      name: '',
      password: '',
      role: 'sales',
      phone: '',
    });
  };

  const handleSaveUser = () => {
    if (!newUser.username.trim() || !newUser.name.trim()) {
      Alert.alert('Error', 'El usuario y nombre son requeridos');
      return;
    }

    if (!editingUser && !newUser.password.trim()) {
      Alert.alert('Error', 'La contraseña es requerida para nuevos usuarios');
      return;
    }

    if (editingUser) {
      updateUserMutation.mutate({
        id: editingUser.id,
        ...newUser,
      });
    } else {
      createUserMutation.mutate(newUser);
    }
  };

  const handleDeleteUser = (user: User) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que quieres eliminar al usuario "${user.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteUserMutation.mutate(user.id),
        },
      ]
    );
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setNewUser({
      username: user.username,
      name: user.name,
      password: '',
      role: user.role,
      phone: user.phone || '',
    });
    setShowAddModal(true);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown size={20} color="#f59e0b" />;
      case 'admin':
        return <Shield size={20} color="#3b82f6" />;
      case 'support':
        return <UserCheck size={20} color="#10b981" />;
      default:
        return <User size={20} color="#6b7280" />;
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Super Admin';
      case 'admin':
        return 'Administrador';
      case 'support':
        return 'Soporte';
      case 'sales':
        return 'Ventas';
      default:
        return role;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'suspended':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activo';
      case 'inactive':
        return 'Inactivo';
      case 'suspended':
        return 'Suspendido';
      default:
        return status;
    }
  };

  const UserCard = ({ user }: { user: User }) => (
    <View className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          {/* Información principal */}
          <View className="flex-row items-center mb-2">
            {getRoleIcon(user.role)}
            <Text className="font-semibold text-gray-900 text-base ml-2">
              {user.name}
            </Text>
          </View>
          
          <Text className="text-gray-600 text-sm mb-2">@{user.username}</Text>
          
          {user.phone && (
            <Text className="text-gray-500 text-sm mb-2">{user.phone}</Text>
          )}

          {/* Badges */}
          <View className="flex-row items-center mb-2">
            <View className="bg-blue-100 px-2 py-1 rounded-full mr-2">
              <Text className="text-blue-800 text-xs font-medium">
                {getRoleText(user.role)}
              </Text>
            </View>
            <View className={`px-2 py-1 rounded-full ${getStatusColor(user.status)}`}>
              <Text className="text-xs font-medium">
                {getStatusText(user.status)}
              </Text>
            </View>
          </View>

          {/* Último acceso */}
          {user.lastLogin && (
            <Text className="text-gray-400 text-xs">
              Último acceso: {new Date(user.lastLogin).toLocaleDateString()}
            </Text>
          )}
        </View>

        {/* Acciones */}
        <View className="flex-row">
          <TouchableOpacity
            onPress={() => handleEditUser(user)}
            className="p-2 mr-1"
          >
            <Edit size={18} color="#3b82f6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDeleteUser(user)}
            className="p-2"
          >
            <Trash2 size={18} color="#ef4444" />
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
          <Text className="text-2xl font-bold text-gray-900">Usuarios</Text>
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            className="bg-blue-600 px-4 py-2 rounded-lg flex-row items-center"
          >
            <Plus size={20} color="white" />
            <Text className="text-white font-medium ml-2">Agregar</Text>
          </TouchableOpacity>
        </View>

        {/* Búsqueda */}
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Search size={20} color="#6b7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Buscar usuarios..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      {/* Filtros por rol */}
      <View className="bg-white px-6 py-3 border-b border-gray-200">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedRole('all')}
            className={`px-4 py-2 rounded-full mr-3 ${
              selectedRole === 'all' ? 'bg-blue-600' : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm ${
              selectedRole === 'all' ? 'text-white' : 'text-gray-700'
            }`}>
              Todos
            </Text>
          </TouchableOpacity>
          
          {['super_admin', 'admin', 'support', 'sales'].map((role) => (
            <TouchableOpacity
              key={role}
              onPress={() => setSelectedRole(role)}
              className={`px-4 py-2 rounded-full mr-3 ${
                selectedRole === role ? 'bg-blue-600' : 'bg-gray-100'
              }`}
            >
              <Text className={`text-sm ${
                selectedRole === role ? 'text-white' : 'text-gray-700'
              }`}>
                {getRoleText(role)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Lista de usuarios */}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <UserCard user={item} />}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-12">
            <Users size={64} color="#9ca3af" />
            <Text className="text-gray-500 text-lg mt-4">
              No se encontraron usuarios
            </Text>
            <Text className="text-gray-400 text-center mt-2">
              {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Agrega tu primer usuario'}
            </Text>
          </View>
        )}
      />

      {/* Modal para agregar/editar usuario */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView className="flex-1 bg-white">
          {/* Header del modal */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
            <TouchableOpacity onPress={() => {
              setShowAddModal(false);
              setEditingUser(null);
              resetForm();
            }}>
              <Text className="text-blue-600 font-medium">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold">
              {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
            </Text>
            <TouchableOpacity
              onPress={handleSaveUser}
              disabled={createUserMutation.isPending || updateUserMutation.isPending}
            >
              <Text className="text-blue-600 font-medium">
                {createUserMutation.isPending || updateUserMutation.isPending ? 'Guardando...' : 'Guardar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Formulario */}
          <ScrollView className="flex-1 px-6 py-4">
            {/* Nombre completo */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Nombre Completo *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Juan Pérez"
                value={newUser.name}
                onChangeText={(text) => setNewUser(prev => ({ ...prev, name: text }))}
              />
            </View>

            {/* Nombre de usuario */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Usuario *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="jperez"
                value={newUser.username}
                onChangeText={(text) => setNewUser(prev => ({ ...prev, username: text }))}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Contraseña */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">
                Contraseña {editingUser ? '(dejar vacío para mantener actual)' : '*'}
              </Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="••••••••"
                value={newUser.password}
                onChangeText={(text) => setNewUser(prev => ({ ...prev, password: text }))}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Teléfono */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Teléfono</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="+1 (809) 123-4567"
                value={newUser.phone}
                onChangeText={(text) => setNewUser(prev => ({ ...prev, phone: text }))}
                keyboardType="phone-pad"
              />
            </View>

            {/* Rol */}
            <View className="mb-6">
              <Text className="text-gray-700 font-medium mb-2">Rol *</Text>
              <View className="bg-gray-50 border border-gray-200 rounded-lg">
                <TouchableOpacity
                  className="px-4 py-3 flex-row items-center justify-between"
                  onPress={() => {
                    Alert.alert(
                      'Seleccionar Rol',
                      '',
                      [
                        { text: 'Ventas', onPress: () => setNewUser(prev => ({ ...prev, role: 'sales' })) },
                        { text: 'Soporte', onPress: () => setNewUser(prev => ({ ...prev, role: 'support' })) },
                        { text: 'Administrador', onPress: () => setNewUser(prev => ({ ...prev, role: 'admin' })) },
                        { text: 'Super Admin', onPress: () => setNewUser(prev => ({ ...prev, role: 'super_admin' })) },
                        { text: 'Cancelar', style: 'cancel' },
                      ]
                    );
                  }}
                >
                  <View className="flex-row items-center">
                    {getRoleIcon(newUser.role)}
                    <Text className="text-gray-900 ml-2">
                      {getRoleText(newUser.role)}
                    </Text>
                  </View>
                  <Text className="text-gray-400">▼</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Información adicional */}
            <View className="bg-blue-50 rounded-lg p-4 mb-6">
              <Text className="text-blue-800 font-medium mb-2">Permisos del Rol</Text>
              <Text className="text-blue-700 text-sm">
                {newUser.role === 'super_admin' && 'Acceso completo a todas las funciones del sistema'}
                {newUser.role === 'admin' && 'Gestión de usuarios, productos y configuraciones de la tienda'}
                {newUser.role === 'support' && 'Atención al cliente y gestión de órdenes'}
                {newUser.role === 'sales' && 'Gestión de órdenes y productos, sin acceso a usuarios'}
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default UsersScreen;