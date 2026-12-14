# Findly — Frontend

Plataforma para prestadores de serviços (projeto acadêmico, dados fictícios).

**Tecnologias:** React 18, Vite, Ant Design 5, React Router.
**Persistência:** sempre por meio de DAOs (`src/daos`). Com a variável `VITE_API_URL` o sistema usa o backend (API + MongoDB); sem ela, usa o `localStorage`.

## Como rodar

```bash
npm install
npm run dev
```

Acesse o endereço mostrado no terminal (normalmente http://localhost:5173).

## Estrutura

```
src/
 ├─ components/   componentes reutilizáveis
 ├─ daos/         acesso aos dados (LocalStorageDAO + um DAO por entidade)
 ├─ models/       constantes e dados iniciais de cada entidade
 ├─ pages/        telas (uma por CRUD)
 ├─ App.jsx       layout e rotas
 └─ main.jsx      ponto de entrada
```

## Deploy

Projeto pronto para a Vercel (`vercel.json` já configurado para rotas do React Router).

## Usando o backend

1. Suba o backend (`npm run dev` na pasta do backend).
2. Crie o arquivo `.env.local` nesta pasta com: `VITE_API_URL=http://localhost:3000/api`
3. Reinicie o `npm run dev` do frontend.

Na Vercel, defina `VITE_API_URL` em **Settings → Environment Variables** e faça um novo deploy.
