import dayjs from 'dayjs';

// O nome não pode começar com número ou caractere especial
export const regraNome = {
  pattern: /^[A-Za-zÀ-ÿ]/,
  message: 'O nome não pode começar com números ou caracteres especiais.',
};

// Validação de CPF 
export function cpfValido(valor) {
  const n = String(valor || '').replace(/\D/g, '');
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
  const digito = (tamanho) => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(n[i]) * (tamanho + 1 - i);
    return ((soma * 10) % 11) % 10;
  };
  return digito(9) === Number(n[9]) && digito(10) === Number(n[10]);
}

export const regraCpf = {
  validator(_, valor) {
    if (!valor) return Promise.resolve(); 
    const n = String(valor).replace(/\D/g, '');
    if (n.length < 11) return Promise.reject(new Error('CPF inválido. Informe os 11 dígitos.'));
    if (!cpfValido(valor)) return Promise.reject(new Error('CPF inválido. Confira os dígitos informados.'));
    return Promise.resolve();
  },
};

// Data de nascimento: anterior a hoje, idade de 18 a 149 anos
export const regraNascimento = {
  validator(_, valor) {
    if (!valor) return Promise.resolve();
    if (!valor.isBefore(dayjs(), 'day')) {
      return Promise.reject(new Error('A data de nascimento deve ser anterior à data atual.'));
    }
    const idade = dayjs().diff(valor, 'year');
    if (idade < 18) return Promise.reject(new Error('O cadastro é permitido apenas para maiores de 18 anos.'));
    if (idade >= 150) return Promise.reject(new Error('Data de nascimento inválida.'));
    return Promise.resolve();
  },
};

export const calcularIdade = (dataIso) => (dataIso ? dayjs().diff(dayjs(dataIso), 'year') : null);
