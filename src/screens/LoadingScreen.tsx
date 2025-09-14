// src/screens/LoadingScreen.tsx
import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const LoadingScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-blue-600 items-center justify-center">
      <View className="items-center">
        <View className="w-24 h-24 bg-white rounded-full items-center justify-center mb-6">
          <Text className="text-blue-600 text-3xl font-bold">B</Text>
        </View>
        <ActivityIndicator size="large" color="white" />
        <Text className="text-white text-lg font-medium mt-4">
          Cargando...
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default LoadingScreen;