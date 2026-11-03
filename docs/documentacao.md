# TaskFlow — Documentação do Projeto

**Projeto Integrador III-B | PUC Goiás | ADS**  
**Versão:** 1.1 — convenções de implementação | **Data:** 03/11/2026 | **Entrega:** 07/12/2026

> **Organização parceira:** Vorix Agência, representada por seu fundador, Lucas Guandallini. A necessidade que orienta o projeto foi levantada em conversa telefônica realizada em outubro de 2026, registrada na seção 2.7.

## 1. Resumo

O **TaskFlow** será um sistema web de gerenciamento de projetos e tarefas para equipes pequenas. O usuário poderá criar uma conta, organizar projetos com prazos e membros, atribuir tarefas, acompanhar o andamento em um quadro Kanban e visualizar vencimentos no calendário.

O projeto será desenvolvido como um **monorepo**, composto por um frontend **Next.js + TypeScript + shadcn/ui** e uma API **Python + FastAPI**. A API seguirá o padrão **monólito modular**, utilizando **SQLAlchemy + SQLite** para persistência. Os modelos serão **anêmicos**, enquanto as regras de negócio ficarão concentradas em classes de serviço.

## 2. Contextualização e justificativa

### 2.1 Organização parceira

A **Vorix Agência** é uma agência de marketing focada em estratégia, conteúdo e performance para acelerar os resultados de seus clientes. O interlocutor do projeto é **Lucas Guandallini**, fundador da agência.

- Site: <https://vorix-agencia.vercel.app>
- Instagram: [@vorixagencia](https://instagram.com/vorixagencia)

### 2.2 Problema identificado

Em conversa com o fundador, a agência relatou a necessidade de um sistema que permita **controlar os projetos que atende** e também **os leads** com que trabalha, e pediu a indicação de uma ferramenta no formato Kanban para organizar esse trabalho. Sem uma ferramenta própria para isso, fica difícil centralizar quais atividades existem em cada projeto, quem é responsável, o que está em andamento, o que já foi concluído e quais prazos se aproximam.

### 2.3 Solução proposta

Disponibilizar um sistema web com informações centralizadas por projeto, gerenciamento de membros, tarefas com status e prazos, visualização Kanban e calendário de entregas.

### 2.4 Objetivo geral

Desenvolver uma aplicação web simples que organize e permita acompanhar atividades de projetos.

### 2.5 Objetivos específicos

- Permitir cadastro e acesso autenticado.
- Organizar projetos, prazos e seus membros.
- Criar, atribuir, acompanhar e concluir tarefas.
- Apresentar atividades no quadro Kanban.
- Visualizar prazos e entregas em calendário integrado.
- Aplicar planejamento, acompanhamento e documentação de projeto de software.

### 2.6 Público beneficiado

A Vorix Agência, como beneficiária direta, e, de forma mais ampla, pequenas equipes e agências que precisam acompanhar projetos, responsáveis e prazos sem depender de ferramentas pagas.

### 2.7 Registro da interação com a organização parceira

| Item | Registro |
|---|---|
| Organização | Vorix Agência |
| Interlocutor | Lucas Guandallini, fundador |
| Data | Outubro de 2026 |
| Forma | Ligação telefônica |
| Demanda apresentada | Sugestão de ferramenta Kanban para organizar o trabalho; necessidade de um sistema para controlar os projetos atendidos e os leads |
| Encaminhamento imediato | Foi sugerido o Trello como solução já disponível para uso imediato |
| Uso no projeto | A demanda orientou o escopo do TaskFlow: projetos com prazos e membros, tarefas com responsáveis, quadro Kanban e calendário de vencimentos |
| Necessidade não atendida no MVP | Controle de leads, registrado como melhoria futura (seção 3) |
| Autorização | O nome da organização e do fundador é citado com autorização |

O TaskFlow foi desenvolvido como alternativa própria e gratuita para a parte da demanda relativa a projetos e tarefas.

## 3. Delimitação do MVP

### Incluído

Autenticação, projetos, associação de membros já cadastrados, tarefas com responsável e prazo, Kanban e calendário interno integrado. Indicadores simples são opcionais.

### Melhoria futura identificada com a parceira

Controle de leads (cadastro de potenciais clientes e acompanhamento de etapas comerciais), solicitado pela Vorix Agência e mantido fora do MVP para preservar o prazo acadêmico.

### Não incluído

Planos comerciais, cobrança, permissões avançadas, anexos, comentários, notificação por e-mail, notificações push, chat, integração com terceiros, aplicações móveis e microsserviços.

**Observação de requisito:** a integração com calendário no enunciado não cita fornecedor externo. A solução proposta usa calendário **interno**, alimentado por tarefas/projetos persistidos, **pendente de confirmação com o professor**.

## 4. Tecnologias

| Área | Escolha | Propósito |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript | Rotas, páginas, componentes e cliente HTTP |
| Interface | shadcn/ui | Componentes acessíveis e consistentes, incorporados ao projeto |
| Estilos | Tailwind CSS | Layout responsivo e personalização dos componentes |
| Backend | Python + FastAPI | Endpoints REST e serviços |
| Contratos | Pydantic | Schemas, validação estrutural e serialização |
| ORM | SQLAlchemy | Mapeamento e acesso a dados |
| Migrations | Alembic | Evolução do schema |
| Banco | SQLite | Banco único e execução local simplificada |
| Autenticação | JWT + hash de senha seguro | Controle de acesso |
| Testes backend | pytest | Regras de serviço e endpoints |
| Gestão | GitHub Projects | Backlog, andamento e evidências |
| Versionamento | Git + GitHub | Código e histórico |

## 5. Arquitetura e decisões técnicas

### 5.1 Monorepo e monólito modular

O repositório conterá duas aplicações: `apps/web` e `apps/api`. A API será **um único processo lógico**, com módulos de autenticação, usuários, projetos e tarefas, compartilhando o mesmo banco.

- **Monorepo** é a organização do código, não sinônimo de monólito.
- **Monólito modular** refere-se à API FastAPI: módulos no mesmo deploy e no mesmo banco.
- A interface Next.js consome a API REST; não haverá um segundo conjunto de regras de negócio no frontend.

### 5.2 Modelos anêmicos + serviços

Essa é uma decisão explícita do projeto:

1. **Models (SQLAlchemy):** representam dados, relações, constraints e mapeamento. Não contêm métodos com regras de negócio.
2. **Schemas (Pydantic):** descrevem contratos HTTP e validam formato/tipos dos dados.
3. **Repositories:** encapsulam operações de persistência e consultas; não decidem permissões ou política de negócio.
4. **Services:** concentram casos de uso, regras de negócio, validações contextuais, autorização e coordenação dos repositórios.
5. **Routers (FastAPI):** interpretam a requisição, obtêm a identidade autenticada, chamam serviços e retornam respostas HTTP.

**Regra:** nenhuma operação de negócio será implementada dentro de uma entidade ORM. Exemplo: `TaskService.change_status()` valida acesso e status, altera os campos de `Task` e usa `TaskRepository` para salvar.

### 5.3 Convenções obrigatórias de código

**Interface:** utilizar **shadcn/ui** sobre Tailwind CSS. Os componentes adicionados pelo shadcn/ui ficam versionados em `apps/web/src/components/ui`; componentes de funcionalidades ficam em `features/` e os elementos reutilizáveis da aplicação, em `components/`. Usar os componentes oficiais sempre que atenderem à necessidade; customização apenas quando houver motivo funcional ou visual.

**Código sem comentários:** não adicionar comentários de linha, de bloco, comentários de documentação nem docstrings explicativas em código Python, TypeScript, TSX ou configurações produzidas para o projeto. Explicações arquiteturais, decisões e instruções de execução devem ficar nos arquivos Markdown. Clareza deve vir de nomes, tipos e funções bem definidas.

**Enums:** preferir enums tipados para valores de domínio com conjunto fechado, por exemplo `TaskStatus` (`TODO`, `IN_PROGRESS`, `DONE`) e, caso necessário no contrato do calendário, `CalendarEventType` (`PROJECT_DUE`, `TASK_DUE`). Compartilhar as mesmas representações textuais na API, banco e frontend. Em Python, utilizar `StrEnum` quando apropriado; em TypeScript, `enum` de strings.

**Constantes:** substituir números ou strings mágicas com significado de negócio, segurança, configuração ou integração por constantes nomeadas. Usar escopo local para uso restrito, módulo para configurações compartilhadas e classe de constantes quando houver agrupamento semântico válido. **Não usar enum para reunir números arbitrários ou opções que não constituem um conjunto de estados semânticos.** Evitar abstrair literais triviais de controle de fluxo, como `0` em índice e `1` em incremento.

**Responsabilidades e padrões:** routers enxutos, services com lógica e controle de autorização, repositories de persistência e models anêmicos. TypeScript com tipagem estrita; Python com type hints nos serviços, repositórios e contratos. Nada de regras de negócio duplicadas no frontend.

Exemplo ilustrativo de enum do backend, sem comentários:

```python
from enum import StrEnum

class TaskStatus(StrEnum):
    TODO = "TODO"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"
```

Exemplo correspondente no frontend:

```typescript
export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  DONE = "DONE",
}
```

Exemplo de constantes independentes de um enum:

```python
class PaginationConstants:
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100
```

### 5.4 Responsabilidades dos módulos

| Módulo | Modelos ou responsabilidade | Serviços principais |
|---|---|---|
| `auth` | Sessões JWT, hash e validação de credenciais | `AuthService` |
| `users` | `User` | `UserService` |
| `projects` | `Project`, `ProjectMember` | `ProjectService` |
| `tasks` | `Task` | `TaskService` |
| `calendar` | Consulta e agregação de prazos, sem modelo próprio | `CalendarService` (leitura) |
| `core` / `db` | Configuração, dependências e conexão | Infraestrutura compartilhada |

O calendário tem um módulo leve de **consulta/agregação**, mas não exige um modelo ou tabela próprios: lê projetos e tarefas existentes. No frontend, é uma visualização das entregas.

## 6. Estrutura do monorepo

```text
taskflow/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (public)/login/
│   │   │   │   ├── (public)/register/
│   │   │   │   └── (private)/
│   │   │   │       ├── projects/
│   │   │   │       └── calendar/
│   │   │   ├── components/
│   │   │   │   └── ui/
│   │   │   ├── features/
│   │   │   │   ├── auth/
│   │   │   │   ├── projects/
│   │   │   │   ├── tasks/
│   │   │   │   └── calendar/
│   │   │   └── lib/
│   │   ├── components.json
│   │   └── package.json
│   └── api/
│       ├── app/
│       │   ├── main.py
│       │   ├── core/
│       │   ├── db/
│       │   └── modules/
│       │       ├── auth/
│       │       │   ├── router.py
│       │       │   ├── schemas.py
│       │       │   └── service.py
│       │       ├── users/
│       │       │   ├── models.py
│       │       │   ├── repository.py
│       │       │   ├── schemas.py
│       │       │   └── service.py
│       │       ├── projects/
│       │       │   ├── models.py
│       │       │   ├── repository.py
│       │       │   ├── schemas.py
│       │       │   ├── service.py
│       │       │   └── router.py
│       │       ├── tasks/
│       │       │   ├── models.py
│       │       │   ├── repository.py
│       │       │   ├── schemas.py
│       │       │   ├── service.py
│       │       │   └── router.py
│       │       └── calendar/
│       │           ├── router.py
│       │           ├── schemas.py
│       │           └── service.py
│       ├── alembic/
│       ├── tests/
│       └── pyproject.toml
├── AGENTS.md
├── docs/
│   ├── requisitos.md
│   ├── documentacao.md
│   └── diagramas.md
├── .env.example
├── .gitignore
└── README.md
```

Essa árvore é **proposta**, podendo ser ajustada na implementação sem mudar a separação de responsabilidades.

## 7. Modelo de dados

| Entidade | Campos centrais | Observações |
|---|---|---|
| `User` | `id`, `name`, `email`, `password_hash`, `created_at` | E-mail único e normalizado |
| `Project` | `id`, `name`, `description`, `due_date`, `created_by_id`, `created_at` | Criador obrigatório |
| `ProjectMember` | `project_id`, `user_id` | Chave composta; relação N:N entre projeto e usuário |
| `Task` | `id`, `project_id`, `assigned_to_id`, `title`, `description`, `due_date`, `status`, `created_at`, `updated_at` | Responsável opcional, status inicial `TODO` |

- Chaves `id`: inteiros gerados pelo banco no MVP.
- Datas de prazo: `DATE` (`YYYY-MM-DD`); timestamps técnicos em UTC.
- `Project.due_date` e `Task.due_date` obrigatórios nesta primeira versão.
- `Task.assigned_to_id` pode ser nulo enquanto não houver responsável.
- Status persistido como string enumerada de `TaskStatus`: `TODO`, `IN_PROGRESS`, `DONE`; contratos TypeScript usam os mesmos valores.
- Chaves estrangeiras e unicidade dos membros devem ser respeitadas no banco, com `PRAGMA foreign_keys=ON` no SQLite.

As relações e classes estão representadas em `diagramas.md`.

## 8. Regras principais e autorização

- Ao criar projeto, cadastrar o criador também como membro.
- Apenas membros consultam projetos, tarefas e eventos do calendário daquele projeto.
- Apenas o criador edita o projeto e gerencia sua composição.
- Um membro pode criar e editar tarefas do projeto.
- O responsável atribuído deve ser membro do mesmo projeto.
- O criador não pode ser removido dos membros.
- A remoção de membro com tarefas atribuídas é rejeitada até ocorrer a desatribuição.
- Mudar o status atualiza o único registro da tarefa; Kanban, listas e calendário refletem esse estado.

**Local de aplicação:** serviços (`ProjectService` e `TaskService`), não modelos ORM nem componentes React.

## 9. Contrato inicial da API

Prefixo sugerido: `/api/v1`. Nomes e corpos serão refinados durante a implementação e publicados pelo OpenAPI (`/docs`).

| Método | Rota | Ação | Autenticação |
|---|---|---|---|
| `POST` | `/auth/register` | Cadastrar usuário | Não |
| `POST` | `/auth/login` | Criar sessão e emitir cookie | Não |
| `POST` | `/auth/logout` | Remover cookie de sessão | Sim |
| `GET` | `/auth/me` | Obter usuário autenticado | Sim |
| `GET` | `/projects` | Listar projetos acessíveis | Sim |
| `POST` | `/projects` | Criar projeto | Sim |
| `GET` | `/projects/{project_id}` | Detalhar projeto autorizado | Sim |
| `PATCH` | `/projects/{project_id}` | Editar projeto (criador) | Sim |
| `GET` | `/projects/{project_id}/members` | Listar membros | Sim |
| `POST` | `/projects/{project_id}/members` | Associar usuário cadastrado (criador) | Sim |
| `DELETE` | `/projects/{project_id}/members/{user_id}` | Remover membro (criador, respeitando regras) | Sim |
| `GET` | `/projects/{project_id}/tasks` | Listar tarefas do projeto | Sim |
| `POST` | `/projects/{project_id}/tasks` | Criar tarefa | Sim |
| `PATCH` | `/tasks/{task_id}` | Editar tarefa | Sim |
| `PATCH` | `/tasks/{task_id}/status` | Alterar status | Sim |
| `GET` | `/calendar?start=YYYY-MM-DD&end=YYYY-MM-DD` | Agregar prazos autorizados | Sim |

**Prefixo:** cada rota da tabela deve ser lida como `/api/v1` + caminho apresentado.  
**Formato:** JSON; autenticação por cookie; erros `400/401/403/404/409/422` conforme causa. Nunca retornar `password_hash`.

### 9.1 Exemplo de entrada de tarefa

```json
{
  "title": "Preparar apresentação",
  "description": "Demonstrar o Kanban",
  "due_date": "2026-11-30",
  "assigned_to_id": 2
}
```

O backend adiciona `project_id` a partir da rota, define `status=TODO` e valida associação do responsável ao projeto.

## 10. Sessão, segurança e tratamento de erros

- Senhas: armazenar apenas hashes adequados, preferencialmente Argon2.
- Sessão: JWT assinado enviado via cookie `HttpOnly`, com expiração definida.
- Cookie: `SameSite` apropriado; `Secure` em HTTPS/produção; aplicar proteção CSRF a rotas que alteram dados.
- Autorização: verificar participação/criação do projeto no serviço, em toda operação sensível.
- Validação: Pydantic para dados de entrada; serviços para regras contextuais.
- Erros: mensagens claras, sem revelar se uma senha estava correta ou expor stack traces ao usuário.
- Segredos: em variáveis de ambiente, nunca no repositório.

### 10.1 Convenções de valores estáveis

| Tipo de valor | Forma recomendada | Exemplo |
|---|---|---|
| Status de tarefa | Enum `TaskStatus` em Python e TypeScript | `TaskStatus.IN_PROGRESS` |
| Tipo de evento de calendário | Enum `CalendarEventType` se o contrato diferenciar a origem | `CalendarEventType.TASK_DUE` |
| Limite de consulta | Constante nomeada | `PaginationConstants.MAX_PAGE_SIZE` |
| Nome de cookie e prefixo de rota | Constante no escopo do módulo de configuração | `SESSION_COOKIE_NAME`, `API_PREFIX` |
| Texto apresentado ao usuário | Identificador centralizado ou recurso de interface, se reutilizado | `AUTH_ERROR_MESSAGE` |

O número ou texto só precisa virar constante quando tiver significado fora da sintaxe básica, risco de divergência ou reutilização relevante. Esse critério evita tanto números mágicos quanto excesso de abstrações.

## 11. Fluxos de interface

1. **Cadastro/Login:** visitante cria conta ou se autentica.
2. **Projetos:** usuário lista seus projetos e cria novo projeto com prazo.
3. **Membros:** criador adiciona usuário já cadastrado via e-mail.
4. **Tarefas:** membro cria tarefa, define responsável e prazo.
5. **Kanban:** membro muda tarefa de coluna e salva o novo status.
6. **Calendário:** usuário navega pelas datas e consulta entregas acessíveis.

O documento `diagramas.md` contém fluxogramas, sequências, classes, componentes e entidade-relacionamento em Mermaid.

## 12. Metodologia e gestão

### 12.1 Abordagem

Planejamento incremental, com ciclos curtos: cada etapa precisa produzir uma parte demonstrável. O GitHub Projects será utilizado para registrar atividades e evidenciar andamento.

**Colunas sugeridas:** Backlog → A fazer → Em andamento → Em revisão → Concluído.

### 12.2 Cronograma proposto

| Janela | Resultado esperado |
|---|---|
| 03–08/11/2026 | Escopo, requisitos, diagramas, GitHub Projects, preparação do repositório |
| 09–15/11/2026 | Monorepo, banco, autenticação e estrutura de serviços |
| 16–22/11/2026 | Projetos, membros, tarefas e Kanban |
| 23–30/11/2026 | Calendário, validações, testes, interface e README |
| 01–07/12/2026 | Revisão, documentação final, vídeo e entrega |

### 12.3 Responsabilidades

Se executado individualmente, o aluno responde pelo levantamento junto à organização parceira, desenvolvimento, testes, gestão e documentação. Caso haja colaboradores, atualizar esta seção com nomes e atribuições reais. O enunciado permite grupos de até cinco alunos.

### 12.4 Registro de gestão (preencher durante o trabalho)

- **Repositório:** `[ADICIONAR URL]`
- **GitHub Projects:** `[ADICIONAR URL]`
- **Autor(es):** `[PREENCHER]`
- **Registro de decisões:** issues, pull requests ou notas do projeto.
- **Evidências:** capturas, histórico de commits, testes executados e demonstração.

### 12.5 Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Escopo crescer além do MVP | Alto | Não iniciar funcionalidades fora dos RFs essenciais |
| Tempo insuficiente | Alto | Priorizar fluxo funcional completo e testes mínimos |
| Erros de autorização entre projetos | Alto | Testar cenários de usuário membro/não membro |
| Divergência na interpretação de calendário | Médio/alto | Confirmar expectativa da disciplina |
| Demanda da parceira maior que o MVP (leads) | Médio | Priorizar projetos e tarefas; registrar controle de leads como melhoria futura |

## 13. Estratégia de testes e aceite

### Backend automatizado

- `AuthService`: cadastro, duplicidade de e-mail, login correto/incorreto.
- `ProjectService`: criação com associação do criador, visibilidade apenas para membros, alteração apenas pelo criador.
- `TaskService`: criação, responsável fora do projeto rejeitado, alteração de status, acesso negado a não membro.
- API: respostas de autenticação, validação e autorização; consistência das listagens e calendário.

### Frontend (fluxo manual)

- Registrar-se e entrar.
- Criar projeto e incluir membro previamente cadastrado.
- Criar tarefa e atribuir membro.
- Mudar status no Kanban e recarregar a tela, verificando persistência.
- Conferir a data no calendário e validar restrições entre usuários.

**Critério global de aceite:** demonstrar os cinco grupos de funcionalidades mínimos previstos na seção 2.3 do enunciado, com persistência real e documentação de como executar.

## 14. Entregáveis acadêmicos e vídeo

### Documentos e acessos

- Documento de contextualização/objetivos/público beneficiado, com a organização parceira Vorix Agência (seção 2).
- Link efetivo para a ferramenta de gestão, incluindo prazos, responsabilidades, riscos e acompanhamento.
- Projeto desenvolvido, preferencialmente em repositório remoto Git acessível ao avaliador.
- Documentação final de metodologia, gestão e funcionalidades implementadas.
- Vídeo gravado de aproximadamente 5 minutos.

### Roteiro sugerido do vídeo (aprox. 5 min)

| Tempo aproximado | Conteúdo |
|---|---|
| 0:00–0:40 | Apresentar a Vorix Agência, o problema identificado e o objetivo |
| 0:40–1:15 | Mostrar o GitHub Projects e a gestão do desenvolvimento |
| 1:15–2:05 | Demonstrar login, projetos, prazos e membros |
| 2:05–3:25 | Criar, atribuir e mover tarefas no Kanban |
| 3:25–4:05 | Mostrar o calendário integrado |
| 4:05–5:00 | Explicar dificuldades, limitações e melhorias futuras |

## 15. Checklist de conclusão

- [ ] Componentes de UI principais usando shadcn/ui, com Tailwind CSS.
- [ ] Revisão sem comentários em código, com enums e constantes nomeadas onde fizer sentido.
- [ ] Repositório inicializado e README reprodutível.
- [ ] Banco e migrações aplicáveis localmente.
- [ ] Login/cadastro e autorização funcionando.
- [ ] Projetos com prazo e membros funcionando.
- [ ] Tarefas e Kanban funcionando.
- [ ] Calendário integrado funcionando.
- [ ] Testes essenciais executados e resultados registrados.
- [ ] Link do GitHub Projects incluído.
- [ ] Documentação revisada para refletir o sistema realmente entregue.
- [ ] Vídeo de ~5 minutos gravado.
- [x] Organização parceira identificada e interação registrada.

## 16. Documentos relacionados e referência

- `requisitos.md` — requisitos, regras, critérios de aceite e rastreabilidade.
- `diagramas.md` — fluxogramas, diagramas de sequência, classes, componentes e ER.
- PUC Goiás. *Proposta do Projeto Integrador III-B*. Goiânia, 2026. Documento da disciplina, pp. 3–5.


## 16. Estado da implementação (03/11/2026)

O monorepo inclui API FastAPI, migração Alembic inicial, testes de integração de endpoints, frontend Next.js com componentes shadcn/ui versionados, autenticação, listagem/edição de projetos, membros, tarefas, Kanban e calendário. Os testes automatizados do backend passaram no ambiente de geração. Os arquivos TS/TSX passaram por análise sintática, mas o build/lint de Next.js não foi executado por indisponibilidade do registro de pacotes npm. A implantação, evidências de gestão e gravação do vídeo acadêmico continuam pendentes.
