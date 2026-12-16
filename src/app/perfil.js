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
import { estilosGlobais } from '../styles/estilosGlobais';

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

          <View style={[estilosGlobais.cardDestaque, { backgroundColor: '#E1ECC8' }]}>
            <View style={estilosGlobais.cardDestaqueTopo}>
              <Text style={estilosGlobais.cardDestaqueEtiqueta}>DESTINO</Text>
              <Text style={estilosGlobais.cardDestaqueEtiqueta}>01 / 03</Text>
            </View>
            <Text style={estilosGlobais.cardDestaqueTitulo}>Perfil</Text>
            <View style={estilosGlobais.divisor} />
            <Text style={estilosGlobais.rotaTexto}>GET /player/{username}</Text>
          </View>

          {carregando && (
            <View style={estilosGlobais.estadoBox}>
              <ActivityIndicator size="large" color="#234B36" />
              <Text style={estilosGlobais.estadoTexto}>Buscando perfil...</Text>
            </View>
          )}

          {!carregando && erro && (
            <View style={estilosGlobais.estadoBox}>
              <Text style={estilosGlobais.erroTexto}>{erro}</Text>
            </View>
          )}

          {!carregando && !erro && perfil && (
            <>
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
                  <Text style={estilosGlobais.username}>{perfil.username}</Text>
                  {perfil.title && (
                    <View style={estilosGlobais.badge}>
                      <Text style={estilosGlobais.badgeTexto}>{perfil.title}</Text>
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
});