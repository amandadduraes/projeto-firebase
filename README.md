# Broadcast SaaS

Projeto prático Full Stack com React, TypeScript, Material UI, TailwindCSS, Firebase Auth, Firestore em tempo real, Cloud Functions e Firebase Hosting.

## Estrutura

- `web/`: frontend Vite + React + TypeScript.
- `functions/`: Cloud Functions em TypeScript.
- `firestore.rules`: isolamento multi-tenant por `ownerId`.
- `firestore.indexes.json`: índices para consultas em tempo real.

## Modelo Firestore

Sem subcoleções:

- `connections`: `{ ownerId, name, createdAt, updatedAt }`
- `contacts`: `{ ownerId, connectionId, name, phone, createdAt, updatedAt }`
- `messages`: `{ ownerId, connectionId, contactIds, body, status, scheduledAt, sentAt, createdAt, updatedAt }`

## Configuração

1. Crie um projeto no Firebase.
2. Ative Auth com e-mail/senha.
3. Crie um banco Firestore.
4. Copie `.env.example` para `web/.env.local` e preencha os dados do app web.
5. Ajuste `.firebaserc` com o ID real do projeto.

## Comandos

```bash
npm install
npm --prefix web install
npm --prefix functions install
npm run build
firebase deploy
```

Para testar localmente:

```bash
npm run emulators
npm --prefix web run dev
```
