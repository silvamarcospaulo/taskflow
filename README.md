# TaskFlow

Sistema web acadêmico para gerenciamento de projetos, membros e tarefas, com quadro Kanban e calendário de prazos.

## Tecnologias

- Frontend: Next.js App Router, TypeScript, Tailwind CSS 4 e componentes shadcn/ui versionados em `apps/web/src/components/ui`.
- Backend: Python 3.12+, FastAPI, Pydantic, SQLAlchemy e Alembic.
- Banco de dados: SQLite.
- Autenticação: Argon2 e JWT em cookie HttpOnly.
- Arquitetura: monorepo com API em monólito modular e modelos anêmicos.

## Pré-requisitos

- Node.js 20.9+ e npm.
- Python 3.12+.
- Terminal com duas janelas, uma para API e outra para frontend.

## Executar com Docker

Pré-requisito: Docker com Docker Compose v2. Na raiz do repositório:

```bash
cp .env.example .env
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

Substitua `JWT_SECRET` em `.env` pelo valor gerado e suba os serviços:

```bash
docker compose up --build
```

- Frontend: <http://localhost:3000>
- API: <http://localhost:8000/api/v1> e documentação em <http://localhost:8000/docs>

As migrações são aplicadas automaticamente ao iniciar a API. O banco SQLite fica no volume `api-data`; para apagá-lo, use `docker compose down -v`. Como `NEXT_PUBLIC_API_URL` é embutido no build do frontend, refaça o build com `docker compose up --build` ao alterá-lo.

## Execução local sem Docker

## 1. Iniciar a API

Abra um terminal na raiz do repositório:

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate
pip install -e '.[test]'
cp ../../.env.example .env
```

No Windows, ative o ambiente com `.venv\Scripts\activate` e use `copy ..\..\.env.example .env` para criar o arquivo.

Edite `apps/api/.env` e substitua `JWT_SECRET` por um segredo seguro. Você pode gerá-lo com:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Aplique as migrações e inicie a API:

```bash
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API: <http://localhost:8000/api/v1>

Documentação OpenAPI: <http://localhost:8000/docs>

Health check: <http://localhost:8000/health>

## 2. Iniciar o frontend

Em outro terminal, na raiz do repositório:

```bash
npm install
cp .env.example apps/web/.env.local
npm run dev:web
```

No Windows, use `copy .env.example apps\web\.env.local`.

Abra <http://localhost:3000>.

O navegador deve usar `localhost` para **ambas** as aplicações, não misturar `localhost` e `127.0.0.1`, para manter a sessão via cookie.

## 3. Executar testes

Em `apps/api`, com o ambiente Python ativado:

```bash
pytest -q
```

Na raiz, após instalar as dependências Node:

```bash
npm --workspace apps/web run typecheck
npm run lint:web
npm run build:web
```

## Como demonstrar

1. Cadastre um usuário e faça login.
2. Crie um projeto com prazo e descrição.
3. Cadastre outro usuário em uma janela privativa, saia e retorne à conta original.
4. Na página do projeto, adicione o segundo usuário como membro usando seu e-mail.
5. Crie uma tarefa atribuída a esse membro, com prazo de entrega.
6. Movimente a tarefa entre A fazer, Em andamento e Concluído.
7. Visite o calendário para conferir os prazos do projeto e da tarefa.
8. Saia do sistema e verifique que o acesso privado exige autenticação.

## Estrutura

```text
taskflow/
├── apps/
│   ├── api/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   ├── db/
│   │   │   └── modules/
│   │   │       ├── auth/
│   │   │       ├── users/
│   │   │       ├── projects/
│   │   │       ├── tasks/
│   │   │       └── calendar/
│   │   ├── alembic/
│   │   └── tests/
│   └── web/
│       └── src/
│           ├── app/
│           ├── components/
│           ├── features/
│           └── lib/
├── docs/
│   ├── requisitos.md
│   ├── documentacao.md
│   └── diagramas.md
└── AGENTS.md
```

## Segurança e implantação

O projeto é preparado para execução local. Não use o segredo de exemplo em produção. Em produção use HTTPS, `COOKIE_SECURE=true`, configure `FRONTEND_ORIGIN` com a origem real e defina uma estratégia segura de domínio/cookies. A API valida a origem informada em operações mutáveis; a estratégia pode exigir ajustes adicionais para uma implantação externa, especialmente se frontend e backend estiverem em sites diferentes.

## Limitações e avaliação acadêmica

O calendário é interno, integrado aos prazos persistidos; confirme com o professor se isso atende à expressão "integração com calendário". A organização parceira é a **Vorix Agência**, cujo fundador relatou a necessidade de controlar projetos e leads; a interação está registrada em [docs/documentacao.md](docs/documentacao.md). O controle de leads fica como melhoria futura.

Os arquivos de gestão acadêmica e o vídeo demonstrativo precisam ser produzidos e entregues separadamente. Não há integração automática com GitHub Projects nesta versão.

## Documentação

- [Requisitos](docs/requisitos.md)
- [Documentação técnica](docs/documentacao.md)
- [Diagramas Mermaid](docs/diagramas.md)
- [Convenções de agentes](AGENTS.md)
