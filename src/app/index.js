import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import BotaoConsulta from '../components/botaoConsulta';

export default function TelaInicial() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  const usernameLimpo = username.trim().toLowerCase();
  const campoVazio = usernameLimpo.length === 0;

  function abrirTela(rota) {
    if (campoVazio) return;

    router.push({
      pathname: rota,
      params: { username: usernameLimpo },
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#234B36" />

      <Image
        source={require('../assets/board.png')}
        style={styles.tabuleiroFundo}
        resizeMode="contain"
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {/* Topo */}
        <View style={styles.topo}>
          <Text style={styles.topoTexto}>CHESS PLAYER EXPLORER</Text>
          <Text style={styles.topoTexto}>00 / 03</Text>
        </View>

        {/* Apresentação */}
        <View style={styles.cabecalho}>
          <Text style={styles.etiqueta}>MENU INICIAL</Text>
          <Text style={styles.titulo}>Chess Player{'\n'}Explorer</Text>
          <Text style={styles.descricao}>
            Explore jogadores do Chess.com e consulte perfil, estatísticas e partidas.
          </Text>
        </View>

        {/* Campo de busca */}
        <View style={styles.secao}>
          <Text style={styles.rotulo}>PESQUISAR JOGADOR</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite o username (ex: hikaru)"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Botões de navegação */}
        <View style={styles.secao}>
          <Text style={styles.rotulo}>ESCOLHA UMA CONSULTA</Text>

          <BotaoConsulta
            numero="01"
            titulo="Perfil"
            subtitulo="Dados do jogador"
            corFundo="#E1ECC8"
            desabilitado={campoVazio}
            onPress={() => abrirTela('/perfil')}
          />

          <BotaoConsulta
            numero="02"
            titulo="Estatísticas"
            subtitulo="Ratings e resultados"
            corFundo="#F5E6B3"
            desabilitado={campoVazio}
            onPress={() => abrirTela('/estatisticas')}
          />

          <BotaoConsulta
            numero="03"
            titulo="Partidas"
            subtitulo="Histórico mensal"
            corFundo="#DCE6EC"
            desabilitado={campoVazio}
            onPress={() => abrirTela('/partidas')}
          />
        </View>

        {/* Rodapé */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>API PÚBLICA CHESS.COM</Text>
          <Text style={styles.rodapeTexto}>03 ROTAS</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#234B36',
  },
  conteudo: {
   flexGrow: 1,
    width: '100%',
    maxWidth: 460,      
    alignSelf: 'center', 
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.15)',
  },
  topoTexto: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  cabecalho: {
    marginTop: 28,
    marginBottom: 24,
  },
  etiqueta: {
    color: '#B8D88E',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    lineHeight: 42,
    marginBottom: 12,
  },
  descricao: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 15,
    lineHeight: 22,
  },
  secao: {
    marginBottom: 20,
  },
  rotulo: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    marginTop: 8,
  },
  rodapeTexto: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  tabuleiroFundo: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    width: 1020,
    height: 420,
    opacity: 0.70,
  }
});