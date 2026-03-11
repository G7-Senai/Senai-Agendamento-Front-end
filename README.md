# FacePass — Frontend

Interface web do sistema FacePass, desenvolvida com React 19 + Vite 7.

## Pré-requisitos

- [Node.js](https://nodejs.org/) v20+
- [Yarn](https://yarnpkg.com/)
- API rodando em `http://localhost:3001` (ver [README da API](https://github.com/G7-Senai/Senai-Agendamento-Api))

---

## Setup

### 1. Clonar o repositório

```bash
git clone https://github.com/G7-Senai/Senai-Agendamento-Front-end.git
cd Senai-Agendamento-Front-end
```

### 2. Instalar dependências

```bash
yarn install
```

### 3. Rodar o dev server

```bash
yarn dev
```

O frontend roda em `http://localhost:5173`.

> **Proxy:** Todas as requisições para `/api/*` são redirecionadas automaticamente para `http://localhost:3001` via configuração do Vite. Não é necessário configurar CORS.

### 4. Login

Acesse `http://localhost:5173` e use um dos usuários de seed da API:

| Role | Email | Senha |
|------|-------|-------|
| SUPERADMIN | `superadmin@test.com` | `123456` |
| ADMIN | `admin@test.com` | `123456` |
| EMPLOYEE | `employee@test.com` | `123456` |
| STUDENT | `student@test.com` | `123456` |
| TEMPORARY | `temporary@test.com` | `123456` |

---

## Scripts disponíveis

| Comando | Descrição |
|---------|-----------|
| `yarn dev` | Dev server com hot reload |
| `yarn build` | Build de produção |
| `yarn preview` | Preview do build local |
| `yarn lint` | Lint do código |

---

## Roadmap de Desenvolvimento

### Fase 1 — Fundação (Sprint 1-2)

| Funcionalidade | Backend | Frontend | Status |
|----------------|---------|----------|--------|
| Login JWT | ✅ | ✅ | Concluído |
| RBAC (roles e guards) | ✅ | ✅ | Concluído |
| CRUD Unidades | ✅ | ✅ | Concluído |
| CRUD Salas | 🔧 Em andamento | 🔧 Em andamento | Sprint 2 |
| CRUD Usuários | 🔧 Em andamento | 🔧 Em andamento | Sprint 2 |
| CRUD Administradores | 🔧 Em andamento | 🔧 Em andamento | Sprint 2 |

### Fase 2 — Reservas (Sprint 3-4)

| Funcionalidade | Status |
|----------------|--------|
| Solicitar reserva de sala | Pendente |
| Aprovar/Rejeitar reservas | Pendente |
| Notificações de status | Pendente |
| Histórico e agenda de reservas | Pendente |

### Fase 3 — Biometria + LGPD (Sprint 5)

| Funcionalidade | Status |
|----------------|--------|
| Cadastro de biometria facial | Pendente |
| Consentimento LGPD | Pendente |
| Criptografia AES-256 em repouso | Pendente |

### Fase 4 — Integração Hikvision (Sprint 6-7)

| Funcionalidade | Status |
|----------------|--------|
| Integração ISAPI com terminais | Pendente |
| Sincronização facial com dispositivos | Pendente |

### Fase 5 — Controle de Acesso Físico (Sprint 7-8)

| Funcionalidade | Status |
|----------------|--------|
| Acesso facial com janela temporal (±15 min) | Pendente |
| Fallback via PIN (single-use, offline) | Pendente |
| Logs de acesso e dashboard | Pendente |

### Fase 6 — Testes e Deploy (Sprint 9-10)

| Funcionalidade | Status |
|----------------|--------|
| Testes com usuários reais | Pendente |
| Correções e ajustes finais | Pendente |
| Deploy piloto no SENAI FIEA | Pendente |
