# ♟️ Chess Player Explorer

Aplicativo mobile desenvolvido em **React Native com Expo** para consultar informações públicas de jogadores do **Chess.com** por meio da sua API oficial somente leitura (*Published-Data API*).

O projeto foi estruturado com foco em navegação entre telas, consumo de múltiplas rotas REST, tratamento de erros e identidade visual própria inspirada no universo do xadrez.

---

## ✨ Funcionalidades

A partir de um único campo de busca na tela inicial, o usuário informa o `username` de um jogador e escolhe qual consulta deseja realizar:

1. **Início (`00 / 03`)**
   - Campo de pesquisa com validação de preenchimento (os botões permanecem desabilitados enquanto o campo estiver vazio).
   - Navegação com passagem de parâmetros via **Expo Router**.
   - Layout responsivo adaptado para dispositivos móveis e visualização web.

2. **Perfil do Jogador (`01 / 03`)**
   - Consome `GET /player/{username}`.
   - Exibe avatar (com fallback para a inicial do nome), `username`, badge de título FIDE, nome completo, localização, número de seguidores e data de criação da conta.
   - Validação de formato de `username` e tratamento para jogador não encontrado (`404`) ou falhas de conexão.

3. **Estatísticas (`02 / 03`)**
   - Consome `GET /player/{username}/stats`.
   - Apresenta os dados separados por modalidade (**Blitz**, **Bullet** e **Rapid**): rating atual, melhor rating, vitórias, derrotas e empates.

4. **Histórico de Partidas (`03 / 03`)**
   - Consome `GET /player/{username}/games/archives` para listar os meses disponíveis.
   - Ao selecionar um mês, consome `GET /player/{username}/games/{YYYY}/{MM}` para exibir as partidas do período com jogadores, ratings, resultado (`V`, `D`, `E`), modalidade e data.

---

## 🛠️ Tecnologias Utilizadas

- **[React Native](https://reactnative.dev/)** — Interface mobile nativa
- **[Expo](https://expo.dev/)** — Ambiente de desenvolvimento e execução
- **[Expo Router](https://docs.expo.dev/router/introduction/)** — Navegação baseada em arquivos e passagem de parâmetros
- **[Axios](https://axios-http.com/)** — Cliente HTTP para requisições à API
- **[Chess.com Published-Data API](https://www.chess.com/news/view/published-data-api)** — API pública somente leitura (`https://api.chess.com/pub`)

---

## 🔗 Rotas da API Consumidas

| Tela | Método | Endpoint | Descrição |
| :--- | :---: | :--- | :--- |
| **Perfil** | `GET` | `/player/{username}` | Dados cadastrais e perfil público do jogador |
| **Estatísticas** | `GET` | `/player/{username}/stats` | Ratings e histórico de resultados por modalidade |
| **Partidas (Meses)** | `GET` | `/player/{username}/games/archives` | Lista de períodos mensais com partidas registradas |
| **Partidas (Mês)** | `GET` | `/player/{username}/games/{YYYY}/{MM}` | Lista detalhada de partidas de um mês específico |

> **Observação:** A API pública do Chess.com não exige chave de autenticação (*API Key*) e pode apresentar respostas em cache de até 12 horas.

---

## 🎨 Identidade Visual

O aplicativo adota um estilo minimalista com identidade própria (sem reproduzir elementos gráficos da plataforma Chess.com):

| Elemento | Hex | Uso |
| :--- | :--- | :--- |
| Verde Principal | `#234B36` | Fundo da tela inicial e botão de retorno |
| Verde Secundário | `#769656` | Badges de título e detalhes |
| Fundo | `#F7F8F5` | Fundo das telas internas |
| Branco | `#FFFFFF` | Cards e listas de dados |
| Texto Principal | `#252A27` | Títulos e valores |
| Destaque Perfil | `#E1ECC8` | Botão e cabeçalho da rota `01 / 03` |
| Destaque Estatísticas | `#F5E6B3` | Botão e cabeçalho da rota `02 / 03` |
| Destaque Partidas | `#DCE6EC` | Botão e cabeçalho da rota `03 / 03` |

---

## 📁 Estrutura de Pastas

```text
Chess/
├── src/
│   ├── app/
│   │   ├── _layout.js          # Configuração da pilha de navegação (Stack)
│   │   ├── index.js            # Tela inicial (busca e menu de consultas)
│   │   ├── perfil.js           # Tela de perfil do jogador
│   │   ├── estatisticas.js     # Tela de estatísticas por modalidade
│   │   └── partidas.js         # Tela de histórico mensal de partidas
│   ├── assets/
│   │   └── board.png           # Imagem de fundo do tabuleiro
│   ├── components/
│   │   ├── BotaoConsulta.js    # Botão reutilizável da tela inicial
│   │   └── ItemPartida.js      # Card de item da lista de partidas
│   └── servico/
│       └── dados.js            # Instância do Axios e funções da API
├── app.json
└── package.json
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- Aplicativo **Expo Go** no celular (Android/iOS) ou um emulador configurado

### Passo a passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/AnaCrisBrito/Chess_Player_Explorer.git
   cd Chess
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor do Expo:**
   ```bash
   npx expo start
   ```

4. **Abra o aplicativo:**
   - **No celular:** escaneie o QR Code exibido no terminal usando o **Expo Go**.
   - **No navegador:** pressione a tecla `w` no terminal.
   - **No emulador Android:** pressione a tecla `a` no terminal.

---

## 🧪 Sugestões de Jogadores para Teste

- `hikaru` — GM (perfil completo com avatar, título e alto volume de partidas)
- `magnuscarlsen` — GM
- `gothamchess` — IM
- `krikor` — GM brasileiro
- `erik` — Perfil sem título FIDE (útil para testar fallback de campos opcionais)

---

## 📄 Aviso Legal

Este é um projeto independente com fins educacionais e de portfólio, sem afiliação oficial com o **Chess.com**. Todos os dados exibidos são públicos e obtidos diretamente da API oficial da plataforma.

---

## 👩‍💻 Autora

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/SEU-USUARIO">
        <img src="https://github.com/SEU-USUARIO.png" width="100px;" alt="Foto de Ana Cristina Brito no GitHub"/><br>
        <sub>
          <b>Ana Cristina Brito</b>
        </sub>
      </a>
    </td>
  </tr>
</table>