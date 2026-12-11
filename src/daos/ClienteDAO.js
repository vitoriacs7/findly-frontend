import { LocalStorageDAO } from './LocalStorageDAO.js';
import { CLIENTES_INICIAIS } from '../models/cliente.js';

class ClienteDAO extends LocalStorageDAO {
  constructor() {
    super('findly_clientes', CLIENTES_INICIAIS);
  }
}

export const clienteDAO = new ClienteDAO();
