import { LocalStorageDAO } from './LocalStorageDAO.js';
import { ApiDAO } from './ApiDAO.js';
import { API_URL } from './config.js';
import { CLIENTES_INICIAIS } from '../models/cliente.js';

class ClienteDAO extends (API_URL ? ApiDAO : LocalStorageDAO) {
  constructor() {
    if (API_URL) super('clientes');
    else super('findly_clientes', CLIENTES_INICIAIS);
  }
}

export const clienteDAO = new ClienteDAO();
