import { LocalStorageDAO } from './LocalStorageDAO.js';
import { PRESTADORES_INICIAIS } from '../models/prestador.js';

class PrestadorDAO extends LocalStorageDAO {
  constructor() {
    super('findly_prestadores', PRESTADORES_INICIAIS);
  }
}

export const prestadorDAO = new PrestadorDAO();
