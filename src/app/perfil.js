import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { buscarPerfil } from '../servico/dados';

const TITULOS = {
  GM: 'GM · Grande Mestre',
  IM: 'IM · Mestre Internacional',
  FM: 'FM · Mestre FIDE',
  CM: 'CM · Candidato a Mestre',
  NM: 'NM · Mestre Nacional',
  WGM: 'WGM · Grande Mestre Feminina',
  WIM: 'WIM · Mestre Int. Feminina',
  WFM: 'WFM · Mestre FIDE Feminina',
  WCM: 'WCM · Candidata a Mestre',
};

function formatarData(timestamp) {
  if (!timestamp) return 'Não informada';
  return new Date(timestamp * 1000).toLocaleDateString('pt-BR');
}

function LinhaInfo({ rotulo, valor, ultima }) {
  return (
    <View style={[styles.linha, !ultima && styles.linhaBorda]}>
      <Text style={styles.linhaRotulo}>{rotulo}</Text>
      <Text style={styles.linhaValor} numberOfLines={1}>
        {valor}
      </Text>
    </View>
  );
}

export default function TelaPerfil() {
  const { username } = useLocalSearchParams();
  const router = useRouter();

  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      const formatoValido = /^[a-zA-Z0-9_-]{3,}$/.test(username.trim());

      if (!formatoValido) {
        setErro('Username inválido. Use apenas letras, números, _ ou - (sem espaços).');
        setCarregando(false);
        return;
      }
      try {
        setCarregando(true);
        setErro(null);
        const dados = await buscarPerfil(username);
        setPerfil(dados);
      } catch (e) {
        if (e.response?.status === 404) {
          setErro(`Jogador "${username}" não encontrado no Chess.com.`);
        } else {
          setErro('Não foi possível carregar o perfil. Verifique sua conexão.');
        }
      } finally {
        setCarregando(false);
      }
    }

    if (username) {
      carregar();
    }
  }, [username]);

  const inicial = username ? username.charAt(0).toUpperCase() : '?';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F8F5" />

      <Image
        source={require('../assets/board.png')}
        style={styles.tabuleiroFundo}
        resizeMode="contain"
        pointerEvents="none"
      />

      <ScrollView contentContainerStyle={styles.conteudo}>
        <View>
          <View style={styles.topo}>
            <Text style={styles.topoTexto}>CHESS PLAYER EXPLORER</Text>
            <Text style={styles.topoTexto}>01 / 03</Text>
          </View>

          <View style={styles.cardDestaque}>
            <View style={styles.cardDestaqueTopo}>
              <Text style={styles.cardDestaqueEtiqueta}>DESTINO</Text>
              <Text style={styles.cardDestaqueEtiqueta}>01 / 03</Text>
            </View>
            <Text style={styles.cardDestaqueTitulo}>Perfil</Text>
            <View style={styles.divisor} />
            <Text style={styles.rotaTexto}>GET /player/{username}</Text>
          </View>

          {carregando && (
            <View style={styles.estadoBox}>
              <ActivityIndicator size="large" color="#234B36" />
              <Text style={styles.estadoTexto}>Buscando perfil...</Text>
            </View>
          )}

          {!carregando && erro && (
            <View style={styles.estadoBox}>
              <Text style={styles.erroTexto}>{erro}</Text>
            </View>
          )}

          {!carregando && !erro && perfil && (
            <>
              <View style={styles.cabecalhoJogador}>
                {perfil.avatar ? (
                  <Image
                    source={{ uri: perfil.avatar }}
                    style={styles.avatarImagem}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarLetra}>{inicial}</Text>
                  </View>
                )}

                <View style={styles.jogadorTextos}>
                  <Text style={styles.username}>{perfil.username}</Text>
                  {perfil.title && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeTexto}>{perfil.title}</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.cardDados}>
                <LinhaInfo
                  rotulo="Nome"
                  valor={perfil.name || 'Não informado'}
                />
                <LinhaInfo
                  rotulo="Localização"
                  valor={perfil.location || 'Não informada'}
                />
                <LinhaInfo
                  rotulo="Seguidores"
                  valor={
                    perfil.followers != null
                      ? perfil.followers.toLocaleString('pt-BR')
                      : '0'
                  }
                />
                <LinhaInfo
                  rotulo="Título"
                  valor={
                    perfil.title
                      ? TITULOS[perfil.title] || perfil.title
                      : 'Sem título'
                  }
                />
                <LinhaInfo
                  rotulo="Conta criada em"
                  valor={formatarData(perfil.joined)}
                  ultima
                />
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoVoltarTexto}>Voltar ao início</Text>
          <Text style={styles.botaoVoltarIcone}>↩</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F5',
  },
  tabuleiroFundo: {
    position: 'absolute',
    bottom: -20,
    alignSelf: 'center',
    width: 520,
    height: 420,
    opacity: 0.28,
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
    borderBottomColor: '#E5E9E4',
    marginBottom: 20,
  },
  topoTexto: {
    color: '#5F6661',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  cardDestaque: {
    backgroundColor: '#E1ECC8',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  cardDestaqueTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardDestaqueEtiqueta: {
    color: '#193526',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  cardDestaqueTitulo: {
    color: '#193526',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 14,
  },
  divisor: {
    height: 1,
    backgroundColor: 'rgba(25, 53, 38, 0.2)',
    marginBottom: 12,
  },
  rotaTexto: {
    color: '#193526',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  estadoBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E9E4',
    padding: 28,
    alignItems: 'center',
    marginBottom: 24,
  },
  estadoTexto: {
    color: '#5F6661',
    fontSize: 14,
    marginTop: 12,
  },
  erroTexto: {
    color: '#8B2626',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  cabecalhoJogador: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarImagem: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
    backgroundColor: '#234B36',
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#234B36',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarLetra: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  jogadorTextos: {
    flex: 1,
    alignItems: 'flex-start',
  },
  username: {
    color: '#252A27',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  badge: {
    backgroundColor: '#769656',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeTexto: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardDados: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E9E4',
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },
  linhaBorda: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E9E4',
  },
  linhaRotulo: {
    color: '#5F6661',
    fontSize: 14,
  },
  linhaValor: {
    color: '#252A27',
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  botaoVoltar: {
    backgroundColor: '#234B36',
    height: 58,
    borderRadius: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  botaoVoltarTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  botaoVoltarIcone: {
    color: '#FFFFFF',
    fontSize: 20,
  },
});