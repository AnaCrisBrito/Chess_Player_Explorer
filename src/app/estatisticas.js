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
import { buscarEstatisticas, buscarPerfil } from '../servico/dados';

function formatarNumero(valor) {
  if (valor == null) return '—';
  return valor.toLocaleString('pt-BR');
}

function CardModalidade({ titulo, dados }) {
  const ratingAtual = formatarNumero(dados?.last?.rating);
  const melhorRating = formatarNumero(dados?.best?.rating);
  const vitorias = dados?.record?.win != null ? dados.record.win.toLocaleString('pt-BR') : '0';
  const derrotas = dados?.record?.loss != null ? dados.record.loss.toLocaleString('pt-BR') : '0';
  const empates = dados?.record?.draw != null ? dados.record.draw.toLocaleString('pt-BR') : '0';

  return (
    <View style={styles.cardModalidade}>
      <View style={styles.cardTopo}>
        <View>
          <Text style={styles.modalidadeTitulo}>{titulo}</Text>
          <Text style={styles.ratingGrande}>{ratingAtual}</Text>
          <Text style={styles.legenda}>rating atual</Text>
        </View>

        <View style={styles.melhorBox}>
          <Text style={styles.legenda}>Melhor rating</Text>
          <Text style={styles.melhorValor}>{melhorRating}</Text>
        </View>
      </View>

      <View style={styles.divisorCard} />

      <View style={styles.rodapeCard}>
        <View>
          <Text style={styles.legenda}>Vitórias</Text>
          <Text style={styles.valorRodape}>{vitorias}</Text>
        </View>
        <View>
          <Text style={styles.legenda}>Derrotas</Text>
          <Text style={styles.valorRodape}>{derrotas}</Text>
        </View>
        <View>
          <Text style={styles.legenda}>Empates</Text>
          <Text style={styles.valorRodape}>{empates}</Text>
        </View>
      </View>
    </View>
  );
}

export default function TelaEstatisticas() {
  const { username } = useLocalSearchParams();
  const router = useRouter();

  const [perfil, setPerfil] = useState(null);
  const [estatisticas, setEstatisticas] = useState(null);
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

        const [dadosPerfil, dadosEstatisticas] = await Promise.all([
          buscarPerfil(username),
          buscarEstatisticas(username),
        ]);

        setPerfil(dadosPerfil);
        setEstatisticas(dadosEstatisticas);
      } catch (e) {
        if (e.response?.status === 404) {
          setErro(`Jogador "${username}" não encontrado no Chess.com.`);
        } else {
          setErro('Não foi possível carregar as estatísticas. Verifique sua conexão.');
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
            <Text style={styles.topoTexto}>02 / 03</Text>
          </View>

          <View style={styles.cardDestaque}>
            <View style={styles.cardDestaqueTopo}>
              <Text style={styles.cardDestaqueEtiqueta}>DESTINO</Text>
              <Text style={styles.cardDestaqueEtiqueta}>02 / 03</Text>
            </View>
            <Text style={styles.cardDestaqueTitulo}>Estatísticas</Text>
            <View style={styles.divisor} />
            <Text style={styles.rotaTexto}>GET /player/{username}/stats</Text>
          </View>

          {carregando && (
            <View style={styles.estadoBox}>
              <ActivityIndicator size="large" color="#234B36" />
              <Text style={styles.estadoTexto}>Buscando estatísticas...</Text>
            </View>
          )}

          {!carregando && erro && (
            <View style={styles.estadoBox}>
              <Text style={styles.erroTexto}>{erro}</Text>
            </View>
          )}

          {!carregando && !erro && estatisticas && (
            <>
              {perfil && (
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
                    <View style={styles.linhaUsername}>
                      <Text style={styles.username}>{perfil.username}</Text>
                      {perfil.title && (
                        <View style={styles.badge}>
                          <Text style={styles.badgeTexto}>{perfil.title}</Text>
                        </View>
                      )}
                    </View>
                    {perfil.name && (
                      <Text style={styles.nomeCompleto}>{perfil.name}</Text>
                    )}
                  </View>
                </View>
              )}

              <View style={styles.listaCards}>
                <CardModalidade titulo="BLITZ" dados={estatisticas.chess_blitz} />
                <CardModalidade titulo="BULLET" dados={estatisticas.chess_bullet} />
                <CardModalidade titulo="RAPID" dados={estatisticas.chess_rapid} />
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
    backgroundColor: '#F5E6B3',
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
  linhaUsername: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  username: {
    color: '#252A27',
    fontSize: 22,
    fontWeight: '700',
  },
  nomeCompleto: {
    color: '#5F6661',
    fontSize: 14,
    marginTop: 2,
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
  listaCards: {
    gap: 14,
    marginBottom: 24,
  },
  cardModalidade: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E9E4',
    padding: 18,
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalidadeTitulo: {
    color: '#5F6661',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  ratingGrande: {
    color: '#252A27',
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 38,
  },
  melhorBox: {
    alignItems: 'flex-end',
  },
  melhorValor: {
    color: '#234B36',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  legenda: {
    color: '#5F6661',
    fontSize: 12,
  },
  divisorCard: {
    height: 1,
    backgroundColor: '#E5E9E4',
    marginVertical: 14,
  },
  rodapeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valorRodape: {
    color: '#252A27',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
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