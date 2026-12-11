
export class LocalStorageDAO {
  constructor(chave, dadosIniciais = []) {
    this.chave = chave;
    if (localStorage.getItem(chave) === null) {
      this._gravar(dadosIniciais);
    }
  }

  _ler() {
    try {
      return JSON.parse(localStorage.getItem(this.chave)) || [];
    } catch {
      return [];
    }
  }

  _gravar(lista) {
    localStorage.setItem(this.chave, JSON.stringify(lista));
  }

  async listar() {
    return this._ler();
  }

  async buscarPorId(id) {
    return this._ler().find((item) => item.id === id) || null;
  }

  async criar(dados) {
    const lista = this._ler();
    const proximoId = lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
    const novo = { ...dados, id: proximoId };
    lista.push(novo);
    this._gravar(lista);
    return novo;
  }

  async atualizar(id, dados) {
    const lista = this._ler();
    const indice = lista.findIndex((item) => item.id === id);
    if (indice === -1) throw new Error('Registro não encontrado.');
    lista[indice] = { ...lista[indice], ...dados, id };
    this._gravar(lista);
    return lista[indice];
  }

  async excluir(id) {
    const lista = this._ler().filter((item) => item.id !== id);
    this._gravar(lista);
  }
}
