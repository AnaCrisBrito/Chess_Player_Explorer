import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';

export default function BotaoConsulta({
  numero,
  titulo,
  subtitulo,
  corFundo,
  onPress,
  desabilitado,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.botao,
        { backgroundColor: corFundo },
        desabilitado && styles.desabilitado,
      ]}
      onPress={onPress}
      disabled={desabilitado}
      activeOpacity={0.8}
    >
      <Text style={styles.numero}>{numero}</Text>

      <View style={styles.textos}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.subtitulo}>{subtitulo}</Text>
      </View>

      <Text style={styles.seta}>→</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 76,
    borderRadius: 18,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  desabilitado: {
    opacity: 0.45,
  },
  numero: {
    fontSize: 13,
    fontWeight: '700',
    color: '#193526',
    marginRight: 16,
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#193526',
  },
  subtitulo: {
    fontSize: 13,
    color: '#252A27',
    marginTop: 2,
  },
  seta: {
    fontSize: 20,
    fontWeight: '600',
    color: '#193526',
  },
});