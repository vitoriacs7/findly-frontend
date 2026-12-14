import { LocalStorageDAO } from './LocalStorageDAO.js';
import { ApiDAO } from './ApiDAO.js';
import { API_URL } from './config.js';
import { AGENDAMENTOS_INICIAIS } from '../models/agendamento.js';

class AgendamentoDAO extends (API_URL ? ApiDAO : LocalStorageDAO) {
  constructor() {
    if (API_URL) super('agendamentos');
    else super('findly_agendamentos', AGENDAMENTOS_INICIAIS);
  }

  // Relacionamentos: agendamentos de um cliente / de um servico
  async listarPorCliente(clienteId) {
    return (await this.listar()).filter((a) => a.clienteId === clienteId);
  }

  async listarPorServico(servicoId) {
    return (await this.listar()).filter((a) => a.servicoId === servicoId);
  }
}

export const agendamentoDAO = new AgendamentoDAO();
