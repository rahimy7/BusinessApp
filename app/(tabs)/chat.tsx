// app/(tabs)/chat.tsx
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ChatMessage {
  id: number;
  from: string;
  message: string;
  timestamp: string;
  status: string;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    // Datos de ejemplo
    const mockMessages = [
      {
        id: 1,
        from: '+1 (809) 555-0123',
        message: 'Hola, necesito información sobre el servicio de aire acondicionado',
        timestamp: new Date().toISOString(),
        status: 'received'
      },
      {
        id: 2,
        from: '+1 (809) 555-0124',
        message: '¿Cuándo pueden venir a hacer la instalación?',
        timestamp: new Date().toISOString(),
        status: 'pending'
      }
    ];
    
    setMessages(mockMessages);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        from: 'Me',
        message: newMessage,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };
      setMessages([message, ...messages]);
      setNewMessage('');
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <TouchableOpacity style={styles.messageCard}>
      <View style={styles.messageHeader}>
        <ThemedText type="defaultSemiBold">{item.from}</ThemedText>
        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      <ThemedText>{item.message}</ThemedText>
      <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]} />
    </TouchableOpacity>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return '#32CD32';
      case 'received': return '#4169E1';
      case 'pending': return '#FFA500';
      default: return '#808080';
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <IconSymbol name="message" size={24} color="#007AFF" />
        <ThemedText type="title">Chat WhatsApp</ThemedText>
      </View>

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id.toString()}
        style={styles.messagesList}
        inverted
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Escribe un mensaje..."
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <IconSymbol name="paperplane.fill" size={20} color="white" />
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  messagesList: {
    flex: 1,
    marginBottom: 16,
  },
  messageCard: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    position: 'relative',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  statusIndicator: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});