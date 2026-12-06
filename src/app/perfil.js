import { View, Text, Button } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function TelaTeste() {
  const { username } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Username recebido: {username}</Text>
      <Button title="Voltar" onPress={() => router.back()} />
    </View>
  );
}