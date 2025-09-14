// src/screens/products/ProductsScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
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
  Package,
  Filter,
  Eye,
  Camera,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { apiRequest } from '../../services/api';

interface Product {
  id: number;
  name: string;
  description?: string;
  price?: string;
  currency?: string;
  category?: string;
  brand?: string;
  sku?: string;
  isActive?: boolean;
  stock?: number;
  images?: string[];
}

const ProductsScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    currency: 'DOP',
    category: '',
    brand: '',
    sku: '',
    stock: 0,
    images: [] as string[],
  });

  const queryClient = useQueryClient();

  // Consultas
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['/api/products', searchTerm, selectedCategory],
    queryFn: () => apiRequest('GET', `/api/products?search=${searchTerm}&category=${selectedCategory}`),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/product-categories'],
    queryFn: () => apiRequest('GET', '/api/product-categories'),
  });

  // Mutaciones
  const createProductMutation = useMutation({
    mutationFn: (productData: any) => apiRequest('POST', '/api/products', productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setShowAddModal(false);
      resetForm();
      Alert.alert('Éxito', 'Producto creado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest('PUT', `/api/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setEditingProduct(null);
      resetForm();
      Alert.alert('Éxito', 'Producto actualizado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: number) => apiRequest('DELETE', `/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      Alert.alert('Éxito', 'Producto eliminado correctamente');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message);
    },
  });

  const resetForm = () => {
    setNewProduct({
      name: '',
      description: '',
      price: '',
      currency: 'DOP',
      category: '',
      brand: '',
      sku: '',
      stock: 0,
      images: [],
    });
  };

  const handleSaveProduct = () => {
    if (!newProduct.name.trim()) {
      Alert.alert('Error', 'El nombre del producto es requerido');
      return;
    }

    if (editingProduct) {
      updateProductMutation.mutate({
        id: editingProduct.id,
        ...newProduct,
      });
    } else {
      createProductMutation.mutate(newProduct);
    }
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que quieres eliminar "${product.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteProductMutation.mutate(product.id),
        },
      ]
    );
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      description: product.description || '',
      price: product.price || '',
      currency: product.currency || 'DOP',
      category: product.category || '',
      brand: product.brand || '',
      sku: product.sku || '',
      stock: product.stock || 0,
      images: product.images || [],
    });
    setShowAddModal(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewProduct(prev => ({
        ...prev,
        images: [...prev.images, result.assets[0].uri],
      }));
    }
  };

  const ProductCard = ({ product }: { product: Product }) => (
    <View className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row">
        {/* Imagen del producto */}
        <View className="w-20 h-20 bg-gray-100 rounded-lg mr-3 items-center justify-center">
          {product.images && product.images.length > 0 ? (
            <Image
              source={{ uri: product.images[0] }}
              className="w-full h-full rounded-lg"
              resizeMode="cover"
            />
          ) : (
            <Package size={24} color="#9ca3af" />
          )}
        </View>

        {/* Información del producto */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 mr-2">
              <Text className="font-semibold text-gray-900 text-base">
                {product.name}
              </Text>
              {product.description && (
                <Text className="text-gray-600 text-sm mt-1" numberOfLines={2}>
                  {product.description}
                </Text>
              )}
              <View className="flex-row items-center mt-2">
                {product.price && (
                  <Text className="font-bold text-green-600 mr-3">
                    {product.currency === 'USD' ? '$' : 'RD$'}{product.price}
                  </Text>
                )}
                {product.stock !== undefined && (
                  <View className={`px-2 py-1 rounded-full ${
                    product.stock > 0 ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <Text className={`text-xs ${
                      product.stock > 0 ? 'text-green-800' : 'text-red-800'
                    }`}>
                      Stock: {product.stock}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Acciones */}
            <View className="flex-row">
              <TouchableOpacity
                onPress={() => handleEditProduct(product)}
                className="p-2 mr-1"
              >
                <Edit size={18} color="#3b82f6" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeleteProduct(product)}
                className="p-2"
              >
                <Trash2 size={18} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Información adicional */}
          <View className="flex-row items-center mt-2">
            {product.category && (
              <View className="bg-blue-100 px-2 py-1 rounded-full mr-2">
                <Text className="text-blue-800 text-xs">{product.category}</Text>
              </View>
            )}
            {product.brand && (
              <View className="bg-gray-100 px-2 py-1 rounded-full">
                <Text className="text-gray-800 text-xs">{product.brand}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900">Productos</Text>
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
            placeholder="Buscar productos..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      {/* Filtros */}
      <View className="bg-white px-6 py-3 border-b border-gray-200">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full mr-3 ${
              selectedCategory === 'all' ? 'bg-blue-600' : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm ${
              selectedCategory === 'all' ? 'text-white' : 'text-gray-700'
            }`}>
              Todos
            </Text>
          </TouchableOpacity>
          {categories.map((category: any) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => setSelectedCategory(category.name)}
              className={`px-4 py-2 rounded-full mr-3 ${
                selectedCategory === category.name ? 'bg-blue-600' : 'bg-gray-100'
              }`}
            >
              <Text className={`text-sm ${
                selectedCategory === category.name ? 'text-white' : 'text-gray-700'
              }`}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Lista de productos */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <ProductCard product={item} />}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-12">
            <Package size={64} color="#9ca3af" />
            <Text className="text-gray-500 text-lg mt-4">
              No se encontraron productos
            </Text>
            <Text className="text-gray-400 text-center mt-2">
              {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Agrega tu primer producto'}
            </Text>
          </View>
        )}
      />

      {/* Modal para agregar/editar producto */}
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
              setEditingProduct(null);
              resetForm();
            }}>
              <Text className="text-blue-600 font-medium">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold">
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </Text>
            <TouchableOpacity
              onPress={handleSaveProduct}
              disabled={createProductMutation.isPending || updateProductMutation.isPending}
            >
              <Text className="text-blue-600 font-medium">
                {createProductMutation.isPending || updateProductMutation.isPending ? 'Guardando...' : 'Guardar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Formulario */}
          <ScrollView className="flex-1 px-6 py-4">
            {/* Imágenes */}
            <View className="mb-6">
              <Text className="text-gray-700 font-medium mb-3">Imágenes</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {newProduct.images.map((image, index) => (
                  <View key={index} className="w-20 h-20 rounded-lg mr-3 relative">
                    <Image
                      source={{ uri: image }}
                      className="w-full h-full rounded-lg"
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => setNewProduct(prev => ({
                        ...prev,
                        images: prev.images.filter((_, i) => i !== index),
                      }))}
                      className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                    >
                      <Text className="text-white text-xs">×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  onPress={pickImage}
                  className="w-20 h-20 bg-gray-100 rounded-lg items-center justify-center border-2 border-dashed border-gray-300"
                >
                  <Camera size={24} color="#9ca3af" />
                </TouchableOpacity>
              </ScrollView>
            </View>

            {/* Nombre */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Nombre *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Nombre del producto"
                value={newProduct.name}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, name: text }))}
              />
            </View>

            {/* Descripción */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Descripción</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Descripción del producto"
                multiline
                numberOfLines={3}
                value={newProduct.description}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, description: text }))}
              />
            </View>

            {/* Precio y Moneda */}
            <View className="flex-row mb-4">
              <View className="flex-1 mr-3">
                <Text className="text-gray-700 font-medium mb-2">Precio</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="0.00"
                  keyboardType="numeric"
                  value={newProduct.price}
                  onChangeText={(text) => setNewProduct(prev => ({ ...prev, price: text }))}
                />
              </View>
              <View className="w-24">
                <Text className="text-gray-700 font-medium mb-2">Moneda</Text>
                <View className="bg-gray-50 border border-gray-200 rounded-lg">
                  <TouchableOpacity
                    className="px-4 py-3"
                    onPress={() => {
                      Alert.alert(
                        'Seleccionar Moneda',
                        '',
                        [
                          { text: 'RD$ (DOP)', onPress: () => setNewProduct(prev => ({ ...prev, currency: 'DOP' })) },
                          { text: '$ (USD)', onPress: () => setNewProduct(prev => ({ ...prev, currency: 'USD' })) },
                          { text: 'Cancelar', style: 'cancel' },
                        ]
                      );
                    }}
                  >
                    <Text className="text-gray-900">
                      {newProduct.currency === 'USD' ? '$' : 'RD$'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Categoría */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Categoría</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Categoría del producto"
                value={newProduct.category}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, category: text }))}
              />
            </View>

            {/* Marca */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">Marca</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Marca del producto"
                value={newProduct.brand}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, brand: text }))}
              />
            </View>

            {/* SKU */}
            <View className="mb-4">
              <Text className="text-gray-700 font-medium mb-2">SKU</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Código del producto"
                value={newProduct.sku}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, sku: text }))}
              />
            </View>

            {/* Stock */}
            <View className="mb-6">
              <Text className="text-gray-700 font-medium mb-2">Stock</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                placeholder="0"
                keyboardType="numeric"
                value={newProduct.stock.toString()}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, stock: parseInt(text) || 0 }))}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default ProductsScreen;