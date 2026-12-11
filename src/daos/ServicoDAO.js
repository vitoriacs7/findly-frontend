import { LocalStorageDAO } from './LocalStorageDAO.js';
import { SERVICOS_INICIAIS } from '../models/servico.js';

class ServicoDAO extends LocalStorageDAO {
  constructor() {
    super('findly_servicos', SERVICOS_INICIAIS);
  }

  async listarPorPrestador(prestadorId) {
    return this._ler().filter((s) => s.prestadorId === prestadorId);
  }
}

export const servicoDAO = new ServicoDAO();
