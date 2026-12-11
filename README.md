# Findly — Frontend

Plataforma para prestadores de serviços (projeto acadêmico, dados fictícios).

**Tecnologias:** React 18, Vite, Ant Design 5, React Router.
**Persistência:** `localStorage`, sempre por meio de DAOs (`src/daos`).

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

link do Deploy: https://findly-six-tau.vercel.app
