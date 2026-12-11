import dayjs from 'dayjs';
import { calcularValores } from '../utils/financeiro.js';

export const MODALIDADES = [
  { value: 'DOMICILIO', label: 'À domicílio' },
  { value: 'ESPACO_FISICO', label: 'Em espaço físico' },
];

export const SITUACOES = [
  { value: 'CONFIRMADO', label: 'Confirmado', cor: 'blue' },
  { value: 'CONCLUIDO', label: 'Concluído', cor: 'green' },
  { value: 'CANCELADO', label: 'Cancelado', cor: 'red' },
];

// Datas de demonstração calculadas a partir de hoje (primeira execução)
const dia = (deslocamento) => dayjs().add(deslocamento, 'day').format('YYYY-MM-DD');

// Cada agendamento relaciona um cliente (clienteId) e um serviço (servicoId)
export const AGENDAMENTOS_INICIAIS = [
  { id: 1, clienteId: 1, servicoId: 1, data: dia(3), hora: '09:00', modalidade: 'DOMICILIO', situacao: 'CONFIRMADO', ...calcularValores(80) },
  { id: 2, clienteId: 1, servicoId: 5, data: dia(-5), hora: '10:00', modalidade: 'ESPACO_FISICO', situacao: 'CONCLUIDO', ...calcularValores(50) },
  { id: 3, clienteId: 1, servicoId: 3, data: dia(-10), hora: '06:00', modalidade: 'DOMICILIO', situacao: 'CONCLUIDO', ...calcularValores(100) },
  { id: 4, clienteId: 2, servicoId: 2, data: dia(5), hora: '10:00', modalidade: 'DOMICILIO', situacao: 'CONFIRMADO', ...calcularValores(150) },
  { id: 5, clienteId: 3, servicoId: 4, data: dia(-2), hora: '14:00', modalidade: 'DOMICILIO', situacao: 'CANCELADO', ...calcularValores(200) },
];
