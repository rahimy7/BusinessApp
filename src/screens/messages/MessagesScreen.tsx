// src/screens/messages/MessagesScreen.tsx
import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquare } from 'lucide-react-native';

const MessagesScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 items-center justify-center px-6">
        <MessageSquare size={64} color="#9ca3af" />
        <Text className="text-gray-500 text-lg mt-4 text-center">
          Mensajes
        </Text>
        <Text className="text-gray-400 text-center mt-2">
          La funcionalidad de mensajes estará disponible próximamente
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default MessagesScreen;