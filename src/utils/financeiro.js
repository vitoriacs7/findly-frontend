export const COMISSAO = 0.1;

const arredondar = (n) => Math.round(n * 100) / 100;

export function calcularValores(valorServico) {
  const comissao = arredondar(valorServico * COMISSAO);
  return { valorServico, comissao, valorLiquido: arredondar(valorServico - comissao) };
}
