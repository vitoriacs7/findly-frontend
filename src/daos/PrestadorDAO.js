import { LocalStorageDAO } from './LocalStorageDAO.js';
import { ApiDAO } from './ApiDAO.js';
import { API_URL } from './config.js';
import { PRESTADORES_INICIAIS } from '../models/prestador.js';

// Com VITE_API_URL usa o backend; sem ela, usa o localStorage
class PrestadorDAO extends (API_URL ? ApiDAO : LocalStorageDAO) {
  constructor() {
    if (API_URL) super('prestadores');
    else super('findly_prestadores', PRESTADORES_INICIAIS);
  }
}

export const prestadorDAO = new PrestadorDAO();
