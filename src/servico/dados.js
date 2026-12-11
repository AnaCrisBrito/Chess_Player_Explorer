import axios from 'axios';

const req = axios.create({
  baseURL: 'https://api.chess.com/pub',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export async function buscarPerfil(username) {
  const user = encodeURIComponent(username.trim().toLowerCase());
  const response = await req.get(`/player/${user}`);
  
  return response.data;
};

export async function buscarEstatisticas(username){
  const user = encodeURIComponent(username.trim().toLowerCase());
  const response = await req.get(`/player/${user}/stats`);
  
  return response.data;
};

export async function buscarMesesDisponiveis(username){
  const user = encodeURIComponent(username.trim().toLowerCase());
  const response = await req.get(`/player/${user}/games/archives`);

  return response.data.archives.reverse();
};

export async function buscarPartidasDoMes(username, ano, mes){
  const user = encodeURIComponent(username.trim().toLowerCase());
  const response = await req.get(`/player/${user}/games/${ano}/${mes}`);

  return response.data.games.reverse();
}