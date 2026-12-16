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
import { estilosGlobais } from '../styles/estilosGlobais';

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
    <View style={estilosGlobais.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F8F5" />

      <Image
        source={require('../assets/board.png')}
        style={estilosGlobais.tabuleiroFundo}
        resizeMode="contain"
        pointerEvents="none"
      />

      <ScrollView contentContainerStyle={estilosGlobais.conteudo}>
        <View>
          <View style={estilosGlobais.topo}>
            <Text style={estilosGlobais.topoTexto}>CHESS PLAYER EXPLORER</Text>
          </View>

          <View style={[estilosGlobais.cardDestaque, { backgroundColor: '#F5E6B3' }]}>
            <View style={estilosGlobais.cardDestaqueTopo}>
              <Text style={estilosGlobais.cardDestaqueEtiqueta}>DESTINO</Text>
              <Text style={estilosGlobais.cardDestaqueEtiqueta}>02 / 03</Text>
            </View>
            <Text style={estilosGlobais.cardDestaqueTitulo}>Estatísticas</Text>
            <View style={estilosGlobais.divisor} />
            <Text style={estilosGlobais.rotaTexto}>GET /player/{username}/stats</Text>
          </View>

          {carregando && (
            <View style={estilosGlobais.estadoBox}>
              <ActivityIndicator size="large" color="#234B36" />
              <Text style={estilosGlobais.estadoTexto}>Buscando estatísticas...</Text>
            </View>
          )}

          {!carregando && erro && (
            <View style={estilosGlobais.estadoBox}>
              <Text style={estilosGlobais.erroTexto}>{erro}</Text>
            </View>
          )}

          {!carregando && !erro && estatisticas && (
            <>
              {perfil && (
                <View style={estilosGlobais.cabecalhoJogador}>
                  {perfil.avatar ? (
                    <Image
                      source={{ uri: perfil.avatar }}
                      style={estilosGlobais.avatarImagem}
                    />
                  ) : (
                    <View style={estilosGlobais.avatarFallback}>
                      <Text style={estilosGlobais.avatarLetra}>{inicial}</Text>
                    </View>
                  )}

                  <View style={estilosGlobais.jogadorTextos}>
                    <View style={styles.linhaUsername}>
                      <Text style={[estilosGlobais.username, { marginBottom: 0 }]}>
                        {perfil.username}
                      </Text>
                      {perfil.title && (
                        <View style={estilosGlobais.badge}>
                          <Text style={estilosGlobais.badgeTexto}>{perfil.title}</Text>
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
          style={estilosGlobais.botaoVoltar}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={estilosGlobais.botaoVoltarTexto}>Voltar ao início</Text>
          <Text style={estilosGlobais.botaoVoltarIcone}>↩</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  linhaUsername: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  nomeCompleto: {
    color: '#5F6661',
    fontSize: 14,
    marginTop: 2,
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
});