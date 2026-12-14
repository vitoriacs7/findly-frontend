import { LocalStorageDAO } from './LocalStorageDAO.js';
import { ApiDAO } from './ApiDAO.js';
import { API_URL } from './config.js';
import { SERVICOS_INICIAIS } from '../models/servico.js';

class ServicoDAO extends (API_URL ? ApiDAO : LocalStorageDAO) {
  constructor() {
    if (API_URL) super('servicos');
    else super('findly_servicos', SERVICOS_INICIAIS);
  }

  // Relacionamento: servicos de um prestador
  async listarPorPrestador(prestadorId) {
    return (await this.listar()).filter((s) => s.prestadorId === prestadorId);
  }
}

export const servicoDAO = new ServicoDAO();
