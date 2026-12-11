export const TIPOS_SERVICO = [
  'Eletricista',
  'Diarista',
  'Personal Trainer',
  'Manicure',
  'Professor Particular',
  'Fotógrafo',
];

export const LOCAIS_ATENDIMENTO = [
  { value: 'DOMICILIO', label: 'À domicílio' },
  { value: 'ESPACO_FISICO', label: 'Em espaço físico' },
  { value: 'AMBOS', label: 'Ambos' },
];

export const PLANOS = [
  { value: 'SIMPLE', label: 'Simple', cor: 'default' },
  { value: 'GOLD', label: 'Gold', cor: 'gold' },
  { value: 'DIAMOND', label: 'Diamond', cor: 'purple' },
];

export const CIDADES = [
  'São Paulo',
  'Rio de Janeiro',
  'Belo Horizonte',
  'Brasília',
  'Curitiba',
  'Porto Alegre',
];

// Dados de demonstração (todos fictícios)
export const PRESTADORES_INICIAIS = [
  {
    id: 1,
    nomeProfissional: 'João Elétrico',
    tipoServico: 'Eletricista',
    descricao: 'Eletricista predial e residencial com 12 anos de experiência.',
    localAtendimento: 'AMBOS',
    cidade: 'São Paulo',
    plano: 'DIAMOND',
  },
  {
    id: 2,
    nomeProfissional: 'Carlos Fit',
    tipoServico: 'Personal Trainer',
    descricao: 'Treino personalizado em academia ou domicílio.',
    localAtendimento: 'AMBOS',
    cidade: 'São Paulo',
    plano: 'GOLD',
  },
  {
    id: 3,
    nomeProfissional: 'Maria das Neves',
    tipoServico: 'Diarista',
    descricao: 'Diarista e faxina profunda para casas e apartamentos.',
    localAtendimento: 'DOMICILIO',
    cidade: 'Rio de Janeiro',
    plano: 'SIMPLE',
  },
  {
    id: 4,
    nomeProfissional: 'Bella Unhas',
    tipoServico: 'Manicure',
    descricao: 'Manicure, pedicure e alongamento de unhas em espaço próprio.',
    localAtendimento: 'ESPACO_FISICO',
    cidade: 'Belo Horizonte',
    plano: 'SIMPLE',
  },
];
