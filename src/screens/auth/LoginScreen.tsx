// src/screens/auth/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, User, Lock } from 'lucide-react-native';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor, completa todos los campos');
      return;
    }

    setIsLoading(true);
    try {
      await login(username, password);
    } catch (error: any) {
      Alert.alert('Error de autenticación', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6">
          {/* Logo y header */}
          <View className="flex-1 justify-center items-center">
            <View className="mb-8 items-center">
              <View className="w-24 h-24 bg-blue-600 rounded-full items-center justify-center mb-4">
                <Text className="text-white text-3xl font-bold">B</Text>
              </View>
              <Text className="text-3xl font-bold text-gray-900 mb-2">
                Business App
              </Text>
              <Text className="text-gray-600 text-center">
                Gestiona tu negocio desde cualquier lugar
              </Text>
            </View>

            {/* Formulario de login */}
            <View className="w-full max-w-sm">
              {/* Campo de usuario */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Usuario
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-3">
                  <User size={20} color="#6b7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900"
                    placeholder="Ingresa tu usuario"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Campo de contraseña */}
              <View className="mb-6">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Contraseña
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-3">
                  <Lock size={20} color="#6b7280" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900"
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="ml-2"
                  >
                    {showPassword ? (
                      <EyeOff size={20} color="#6b7280" />
                    ) : (
                      <Eye size={20} color="#6b7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Botón de login */}
              <TouchableOpacity
                className={`bg-blue-600 rounded-lg py-4 items-center ${
                  isLoading ? 'opacity-50' : ''
                }`}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text className="text-white font-semibold text-lg">
                  {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                </Text>
              </TouchableOpacity>

              {/* Enlaces adicionales */}
              <View className="mt-6 items-center">
                <TouchableOpacity>
                  <Text className="text-blue-600 text-sm">
                    ¿Olvidaste tu contraseña?
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View className="py-6 items-center">
            <Text className="text-gray-400 text-xs">
              © 2024 Business App. Todos los derechos reservados.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;