import { API_URL } from './config.js';

/**
 * DAO que conversa com o backend (API REST) por meio de fetch.
 * Tem os mesmos metodos do LocalStorageDAO, entao as telas nao mudam.
 */
export class ApiDAO {
  constructor(recurso, baseUrl = API_URL) {
    this.url = `${baseUrl}/${recurso}`;
  }

  async _requisitar(caminho, opcoes = {}) {
    let resposta;
    try {
      resposta = await fetch(`${this.url}${caminho}`, {
        headers: { 'Content-Type': 'application/json' },
        ...opcoes,
      });
    } catch {
      throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está no ar.');
    }
    if (resposta.status === 204) return null;

    let corpo = null;
    try {
      corpo = await resposta.json();
    } catch {
      /* resposta sem JSON */
    }
    if (!resposta.ok) {
      throw new Error(corpo?.mensagem || `Erro ${resposta.status} ao falar com o servidor.`);
    }
    return corpo;
  }

  listar() {
    return this._requisitar('');
  }

  async buscarPorId(id) {
    try {
      return await this._requisitar(`/${id}`);
    } catch {
      return null;
    }
  }

  criar(dados) {
    return this._requisitar('', { method: 'POST', body: JSON.stringify(dados) });
  }

  atualizar(id, dados) {
    return this._requisitar(`/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
  }

  async excluir(id) {
    await this._requisitar(`/${id}`, { method: 'DELETE' });
  }
}
