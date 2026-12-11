import { LocalStorageDAO } from './LocalStorageDAO.js';
import { AGENDAMENTOS_INICIAIS } from '../models/agendamento.js';

class AgendamentoDAO extends LocalStorageDAO {
  constructor() {
    super('findly_agendamentos', AGENDAMENTOS_INICIAIS);
  }

  async listarPorCliente(clienteId) {
    return this._ler().filter((a) => a.clienteId === clienteId);
  }

  async listarPorServico(servicoId) {
    return this._ler().filter((a) => a.servicoId === servicoId);
  }
}

export const agendamentoDAO = new AgendamentoDAO();
