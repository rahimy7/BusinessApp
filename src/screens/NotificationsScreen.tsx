// src/screens/NotificationsScreen.tsx
import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell } from 'lucide-react-native';

const NotificationsScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 items-center justify-center px-6">
        <Bell size={64} color="#9ca3af" />
        <Text className="text-gray-500 text-lg mt-4 text-center">
          No hay notificaciones
        </Text>
        <Text className="text-gray-400 text-center mt-2">
          Las notificaciones aparecerán aquí cuando estén disponibles
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default NotificationsScreen;