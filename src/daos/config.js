// Endereco da API do backend (definido na variavel VITE_API_URL).
// Sem ela, o sistema usa o localStorage.
const bruto = import.meta.env?.VITE_API_URL;
export const API_URL = bruto ? bruto.replace(/\/+$/, '') : null;
