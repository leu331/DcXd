# 🍦 Doce Xodó Web Delivery

Um sistema web moderno de delivery para sobremesas, construído com Next.js 15, Firebase e Chakra UI.

## 📋 Índice

- [Tecnologias](#tecnologias)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Scripts Disponíveis](#scripts-disponíveis)
- [To Do List](#to-do-list)
- [Contribuição](#contribuição)

## 🚀 Tecnologias

- [Next.js 15](https://nextjs.org/)
- [React 19](https://react.dev/)
- [Chakra UI](https://chakra-ui.com/)
- [Firebase](https://firebase.google.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [SQLite](https://www.sqlite.org/)

## 📌 Requisitos

- Node.js 18.17 ou superior
- npm, yarn, pnpm ou bun

## 🛠️ Instalação

1. Clone o repositório:

```bash
git clone https://github.com/seu-usuario/doce-xodo.git
```

2. Instale as dependências:

```bash
npm install
# ou
yarn install
# ou
pnpm install
# ou
bun install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env.local
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
# ou
yarn dev
# ou
pnpm dev
# ou
bun dev
```

5. Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

## 📁 Estrutura do Projeto

```
doce-xodo/
├── app/                # Diretório principal da aplicação Next.js
├── components/         # Componentes React reutilizáveis
├── lib/               # Utilitários e configurações
├── public/            # Arquivos estáticos
└── styles/            # Arquivos de estilo
```

## 📜 Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Cria a build de produção
- `npm run start` - Inicia o servidor de produção
- `npm run lint` - Executa a verificação de lint

## 🚀 Deploy

- Instalar a [CLI do Firebase](https://firebase.google.com/docs/cli?hl=pt-br#install_the_firebase_cli)
- Fazer o login `firebase login`
- Fazer o deploy `firebase deploy --only hosting`

- Se tiver algum problema com o next: `firebase experiments:enable webframeworks` [(Ref)](https://firebase.google.com/docs/hosting/frameworks/nextjs?hl=pt-br)

## ✅ To Do List

Funcionalidades Planejadas:

### Fase 1 - Base do Sistema

- [ ] Sistema de autenticação de usuários
- [ ] Painel de administração
- [x] Catálogo de produtos
- [x] Carrinho de compras
- [x] Sistema de pedidos

## ✅ To Do List

Funcionalidades Planejadas:

### Fase 1 - Base do Sistema

- [ ] Sistema de autenticação de usuários
- [ ] Painel de administração
- [x] Catálogo de produtos
- [x] Carrinho de compras
- [x] Sistema de pedidos

### Fase 2 - Experiência do Usuário

- [ ] Sistema de avaliações e comentários
- [ ] Favoritos
- [ ] Histórico de pedidos
- [ ] Sistema de busca e filtros

### Fase 3 - Gestão e Analytics

- [ ] Dashboard para análise de vendas
- [ ] Sistema de cupons e promoções
- [ ] Gestão de estoque
- [ ] Relatórios de vendas
- [ ] Integração com sistemas de pagamento

### Fase 4 - Otimização

- [ ] Implementação de PWA
- [ ] Otimização de performance
- [ ] Testes automatizados
- [ ] Sistema de cache
- [ ] SEO otimizado
