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
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { buscarMesesDisponiveis, buscarPartidasDoMes } from '../servico/dados';

const RESULTADOS_EMPATE = [
  'agreed',
  'repetition',
  'stalemate',
  'insufficient',
  '50move',
  'timevsinsufficient',
];

function extrairAnoMes(url) {
  const partes = url.split('/').filter(Boolean);
  const mes = partes[partes.length - 1];
  const ano = partes[partes.length - 2];
  return { ano, mes, rotulo: `${mes}/${ano}` };
}

function formatarData(timestamp) {
  if (!timestamp) return '';
  return new Date(timestamp * 1000).toLocaleDateString('pt-BR');
}

function obterStatusResultado(resultado) {
  if (resultado === 'win') {
    return { texto: 'Vitória', estilo: styles.badgeVitoria, textoEstilo: styles.badgeTextoVitoria };
  }
  if (RESULTADOS_EMPATE.includes(resultado)) {
    return { texto: 'Empate', estilo: styles.badgeEmpate, textoEstilo: styles.badgeTextoEmpate };
  }
  return { texto: 'Derrota', estilo: styles.badgeDerrota, textoEstilo: styles.badgeTextoDerrota };
}

function CardPartida({ partida, username }) {
  const userNormalizado = username.trim().toLowerCase();
  const jogouDeBrancas = partida.white?.username?.toLowerCase() === userNormalizado;
  const meuLado = jogouDeBrancas ? partida.white : partida.black;
  const status = obterStatusResultado(meuLado?.result);
  const modalidade = partida.time_class ? partida.time_class.toUpperCase() : 'XADREZ';

  return (
    <TouchableOpacity
      style={styles.cardPartida}
      activeOpacity={0.85}
      onPress={() => {
        if (partida.url) {
          Linking.openURL(partida.url);
        }
      }}
    >
      <View style={styles.cardPartidaTopo}>
        <View style={styles.metaEsquerda}>
          <Text style={styles.modalidadeTexto}>{modalidade}</Text>
          <Text style={styles.dataTexto}>{formatarData(partida.end_time)}</Text>
        </View>
        <View style={[styles.badgeResultado, status.estilo]}>
          <Text style={[styles.badgeResultadoTexto, status.textoEstilo]}>{status.texto}</Text>
        </View>
      </View>

      <View style={styles.divisorCard} />

      <View style={styles.jogadorLinha}>
        <View style={styles.jogadorIdentidade}>
          <View style={styles.pecaBranca} />
          <Text
            style={[styles.jogadorNome, jogouDeBrancas && styles.jogadorDestaque]}
            numberOfLines={1}
          >
            {partida.white?.username || 'Desconhecido'}
          </Text>
        </View>
        <Text style={styles.jogadorRating}>{partida.white?.rating ?? '—'}</Text>
      </View>

      <View style={styles.jogadorLinha}>
        <View style={styles.jogadorIdentidade}>
          <View style={styles.pecaPreta} />
          <Text
            style={[styles.jogadorNome, !jogouDeBrancas && styles.jogadorDestaque]}
            numberOfLines={1}
          >
            {partida.black?.username || 'Desconhecido'}
          </Text>
        </View>
        <Text style={styles.jogadorRating}>{partida.black?.rating ?? '—'}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function TelaPartidas() {
  const { username } = useLocalSearchParams();
  const router = useRouter();

  const [meses, setMeses] = useState([]);
  const [mesSelecionado, setMesSelecionado] = useState(null);
  const [partidas, setPartidas] = useState([]);
  const [limiteExibido, setLimiteExibido] = useState(20);
  const [carregandoMeses, setCarregandoMeses] = useState(true);
  const [carregandoPartidas, setCarregandoPartidas] = useState(false);
  const [erro, setErro] = useState(null);
  const [erroPartidas, setErroPartidas] = useState(null);

  useEffect(() => {
    async function carregarMeses() {
      const formatoValido = /^[a-zA-Z0-9_-]{3,}$/.test(username.trim());
      if (!formatoValido) {
        setErro('Username inválido. Use apenas letras, números, _ ou - (sem espaços).');
        setCarregandoMeses(false);
        return;
      }

      try {
        setCarregandoMeses(true);
        setErro(null);

        const urls = await buscarMesesDisponiveis(username);
        const listaMeses = urls.slice(0, 12).map(extrairAnoMes);
        setMeses(listaMeses);

        if (listaMeses.length > 0) {
          setMesSelecionado(listaMeses[0]);
        } else {
          setMesSelecionado(null);
          setPartidas([]);
        }
      } catch (e) {
        if (e.response?.status === 404) {
          setErro(`Jogador "${username}" não encontrado no Chess.com.`);
        } else {
          setErro('Não foi possível carregar as partidas. Verifique sua conexão.');
        }
      } finally {
        setCarregandoMeses(false);
      }
    }

    if (username) {
      carregarMeses();
    }
  }, [username]);

  useEffect(() => {
    async function carregarPartidas() {
      if (!mesSelecionado) return;

      try {
        setCarregandoPartidas(true);
        setErroPartidas(null);
        setLimiteExibido(20);

        const lista = await buscarPartidasDoMes(
          username,
          mesSelecionado.ano,
          mesSelecionado.mes
        );
        setPartidas(lista);
      } catch (e) {
        setErroPartidas('Não foi possível carregar as partidas deste mês. Tente selecionar outro mês.');
      } finally {
        setCarregandoPartidas(false);
      }
    }

    carregarPartidas();
  }, [username, mesSelecionado]);

  const rotaExibida = mesSelecionado
    ? `GET /player/${username}/games/${mesSelecionado.ano}/${mesSelecionado.mes}`
    : `GET /player/${username}/games/archives`;

  const partidasVisiveis = partidas.slice(0, limiteExibido);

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
          </View>

          <View style={styles.cardDestaque}>
            <View style={styles.cardDestaqueTopo}>
              <Text style={styles.cardDestaqueEtiqueta}>DESTINO</Text>
              <Text style={styles.cardDestaqueEtiqueta}>03 / 03</Text>
            </View>
            <Text style={styles.cardDestaqueTitulo}>Partidas</Text>
            <View style={styles.divisor} />
            <Text style={styles.rotaTexto}>{rotaExibida}</Text>
          </View>

          {carregandoMeses && (
            <View style={styles.estadoBox}>
              <ActivityIndicator size="large" color="#234B36" />
              <Text style={styles.estadoTexto}>Buscando histórico de meses...</Text>
            </View>
          )}

          {!carregandoMeses && erro && (
            <View style={styles.estadoBox}>
              <Text style={styles.erroTexto}>{erro}</Text>
            </View>
          )}

          {!carregandoMeses && !erro && meses.length === 0 && (
            <View style={styles.estadoBox}>
              <Text style={styles.estadoTexto}>
                Nenhuma partida registrada para este jogador.
              </Text>
            </View>
          )}

          {!carregandoMeses && !erro && meses.length > 0 && (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listaMeses}
              >
                {meses.map((item) => {
                  const ativo =
                    mesSelecionado?.ano === item.ano && mesSelecionado?.mes === item.mes;
                  return (
                    <TouchableOpacity
                      key={item.rotulo}
                      style={[styles.chipMes, ativo && styles.chipMesAtivo]}
                      onPress={() => setMesSelecionado(item)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipMesTexto, ativo && styles.chipMesTextoAtivo]}>
                        {item.rotulo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {carregandoPartidas ? (
                <View style={styles.estadoBox}>
                  <ActivityIndicator size="large" color="#234B36" />
                  <Text style={styles.estadoTexto}>Carregando partidas...</Text>
                </View>
              ) : erroPartidas ? (
                <View style={styles.estadoBox}>
                  <Text style={styles.erroTexto}>{erroPartidas}</Text>
                </View>
              ) : partidas.length === 0 ? (
                <View style={styles.estadoBox}>
                  <Text style={styles.estadoTexto}>Nenhuma partida encontrada neste mês.</Text>
                </View>
              ) : (
                <View style={styles.listaPartidas}>
                  <Text style={styles.contadorTexto}>
                    Exibindo {partidasVisiveis.length} de {partidas.length} partidas
                  </Text>

                  {partidasVisiveis.map((partida, index) => (
                    <CardPartida
                      key={partida.uuid || partida.url || String(index)}
                      partida={partida}
                      username={username}
                    />
                  ))}

                  {limiteExibido < partidas.length && (
                    <TouchableOpacity
                      style={styles.botaoCarregarMais}
                      onPress={() => setLimiteExibido((atual) => atual + 20)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.botaoCarregarMaisTexto}>Carregar mais partidas</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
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
    backgroundColor: '#D8E4EC',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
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
    textAlign: 'center',
  },
  erroTexto: {
    color: '#8B2626',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  listaMeses: {
    gap: 8,
    paddingBottom: 16,
  },
  chipMes: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E9E4',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipMesAtivo: {
    backgroundColor: '#234B36',
    borderColor: '#234B36',
  },
  chipMesTexto: {
    color: '#5F6661',
    fontSize: 13,
    fontWeight: '600',
  },
  chipMesTextoAtivo: {
    color: '#FFFFFF',
  },
  listaPartidas: {
    gap: 12,
    marginBottom: 24,
  },
  contadorTexto: {
    color: '#5F6661',
    fontSize: 12,
    fontWeight: '600',
  },
  cardPartida: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E9E4',
    padding: 16,
  },
  cardPartidaTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaEsquerda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalidadeTexto: {
    color: '#252A27',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  dataTexto: {
    color: '#5F6661',
    fontSize: 12,
  },
  badgeResultado: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeVitoria: {
    backgroundColor: '#E1ECC8',
  },
  badgeDerrota: {
    backgroundColor: '#F7D9D9',
  },
  badgeEmpate: {
    backgroundColor: '#EAECE9',
  },
  badgeResultadoTexto: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextoVitoria: {
    color: '#193526',
  },
  badgeTextoDerrota: {
    color: '#8B2626',
  },
  badgeTextoEmpate: {
    color: '#4B524D',
  },
  divisorCard: {
    height: 1,
    backgroundColor: '#E5E9E4',
    marginVertical: 12,
  },
  jogadorLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 12,
  },
  jogadorIdentidade: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  pecaBranca: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#252A27',
  },
  pecaPreta: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: '#252A27',
  },
  jogadorNome: {
    color: '#5F6661',
    fontSize: 14,
    flexShrink: 1,
  },
  jogadorDestaque: {
    color: '#252A27',
    fontWeight: '700',
  },
  jogadorRating: {
    color: '#252A27',
    fontSize: 13,
    fontWeight: '600',
  },
  botaoCarregarMais: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#234B36',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoCarregarMaisTexto: {
    color: '#234B36',
    fontSize: 14,
    fontWeight: '700',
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