# TaskFlow — Diagramas (Mermaid)

**Versão:** 1.2 (revisão documental em 08/12/2026)
**Arquitetura:** monorepo Next.js + shadcn/ui + FastAPI; backend monolítico modular; modelos anêmicos e serviços com regras de negócio.
**Status:** visão conceitual da arquitetura e dos fluxos implementados. Nomes de métodos nos diagramas são ilustrativos; os contratos efetivos estão em `documentacao-tecnica.md` e na documentação interativa do serviço.

> Os diagramas abaixo representam a organização conceitual do TaskFlow. Não constituem evidência de execução de testes ou de validação pela organização parceira. Para visualizá-los, utilize um renderizador Markdown com suporte a Mermaid, como a visualização do GitHub.

## 1. Contexto e arquitetura da solução

```mermaid
flowchart TB
    Usuario[Usuário no navegador]

    subgraph Repo[Monorepo TaskFlow]
        subgraph Web[apps/web - Next.js]
            UI[Interface Next.js e componentes shadcn/ui]
            ApiClient[Cliente HTTP]
            UI --> ApiClient
        end

        subgraph Api[apps/api - FastAPI - Monólito modular]
            Router[Rotas REST]
            Auth[AuthService]
            Projects[ProjectService]
            Tasks[TaskService]
            RepoLayer[Repositórios SQLAlchemy]
            Router --> Auth
            Router --> Projects
            Router --> Tasks
            Auth --> RepoLayer
            Projects --> RepoLayer
            Tasks --> RepoLayer
        end
    end

    Database[(SQLite)]
    Usuario --> UI
    ApiClient -->|HTTP JSON e cookie| Router
    RepoLayer --> Database
```

**Leitura:** o frontend conversa com uma única API. A API contém módulos internos de negócio e usa um único banco. O repositório de código ser único **não** significa que frontend e backend estejam no mesmo processo.

## 2. Fluxo principal do usuário

```mermaid
flowchart TD
    Start([Início]) --> Auth{Está autenticado?}
    Auth -->|Não| Login[Entrar ou cadastrar]
    Login --> Valid{Credenciais válidas?}
    Valid -->|Não| Error[Mostrar erro]
    Error --> Login
    Valid -->|Sim| Projects[Lista de projetos]
    Auth -->|Sim| Projects
    Projects --> Choice{O que deseja fazer?}
    Choice -->|Criar projeto| CreateProject[Criar projeto e definir prazo]
    CreateProject --> Projects
    Choice -->|Gerenciar membros| Members[Adicionar ou consultar membros]
    Members --> Projects
    Choice -->|Abrir projeto| Board[Quadro Kanban]
    Board --> TaskAction[Criar, editar ou mover tarefa]
    TaskAction --> Board
    Board --> Calendar[Consultar calendário]
    Calendar --> Board
    Choice -->|Sair| Logout[Encerrar sessão]
    Logout --> End([Fim])
```

## 3. Fluxograma — cadastro e autenticação

```mermaid
flowchart TD
    Request([Cadastro ou login]) --> Type{Qual operação?}
    Type -->|Cadastro| Validate[Validar nome, email e senha]
    Validate --> Exists{Email já existe?}
    Exists -->|Sim| Conflict[Retornar conflito]
    Exists -->|Não| Hash[Gerar hash da senha]
    Hash --> SaveUser[Salvar User pelo repositório]
    SaveUser --> Created[Confirmar cadastro]
    Type -->|Login| FindUser[Buscar usuário pelo email]
    FindUser --> Check{Usuário existe e senha confere?}
    Check -->|Não| Unauthorized[Retornar erro genérico]
    Check -->|Sim| JWT[Emitir JWT no cookie HttpOnly]
    JWT --> Authenticated[Retornar usuário autenticado]
```

**Responsável pelas regras:** `AuthService` (a persistência é delegada a `UserRepository`).

## 4. Fluxograma — criar projeto e gerenciar membros

```mermaid
flowchart TD
    Input([Requisição autenticada]) --> Action{Ação}
    Action -->|Criar projeto| ValidateProject[Validar nome e prazo]
    ValidateProject --> Transaction[Iniciar transação]
    Transaction --> SaveProject[Salvar Project]
    SaveProject --> AddCreator[Salvar ProjectMember do criador]
    AddCreator --> Commit[Confirmar transação]
    Commit --> ReturnProject[Retornar projeto criado]

    Action -->|Adicionar membro| LoadProject[Carregar projeto]
    LoadProject --> IsCreator{É criador?}
    IsCreator -->|Não| Forbidden[Negar acesso]
    IsCreator -->|Sim| FindMember[Buscar usuário cadastrado]
    FindMember --> Exists{Usuário encontrado?}
    Exists -->|Não| NotFound[Retornar não encontrado]
    Exists -->|Sim| Already{Já é membro?}
    Already -->|Sim| Conflict[Informar vínculo existente]
    Already -->|Não| SaveMember[Salvar ProjectMember]
    SaveMember --> MemberAdded[Confirmar inclusão]
```

**Nota:** operações atômicas (criar projeto + registrar criador) são coordenadas pelo `ProjectService` com uma transação de banco.

## 5. Fluxograma — criação e atribuição de tarefa

```mermaid
flowchart TD
    Start([Criar ou editar tarefa]) --> Auth{Sessão válida?}
    Auth -->|Não| Unauthorized[Retornar 401]
    Auth -->|Sim| Load[Carregar projeto]
    Load --> Member{Usuário é membro?}
    Member -->|Não| Forbidden[Retornar 403 ou 404]
    Member -->|Sim| ValidData{Dados e prazo válidos?}
    ValidData -->|Não| Validation[Retornar erro de validação]
    ValidData -->|Sim| Assigned{Responsável informado?}
    Assigned -->|Não| Save[Salvar tarefa]
    Assigned -->|Sim| AssignedMember{Responsável pertence ao projeto?}
    AssignedMember -->|Não| InvalidAssignee[Rejeitar atribuição]
    AssignedMember -->|Sim| Save
    Save --> Persist[Persistir via TaskRepository]
    Persist --> Success[Retornar tarefa]
```

## 6. Fluxograma — movimentação no Kanban

```mermaid
flowchart TD
    Move([Usuário muda coluna no Kanban]) --> Request[PATCH status da tarefa]
    Request --> Find[TaskService carrega tarefa e projeto]
    Find --> Access{Usuário é membro?}
    Access -->|Não| Denied[Negar acesso]
    Access -->|Sim| Status{Status válido?}
    Status -->|Não| Invalid[Rejeitar valor]
    Status -->|Sim| Assign[Atualizar Task.status]
    Assign --> Save[TaskRepository persiste]
    Save --> Refresh[Interface atualiza a coluna]
    Refresh --> Calendar[Calendário e listas usam o mesmo dado]
```

O MVP permite alterações entre quaisquer estados válidos (`TODO`, `IN_PROGRESS`, `DONE`), sem restrições de transição.

## 7. Sequência — criar tarefa (camadas anêmicas)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuário
    participant W as Next.js
    participant R as TaskRouter
    participant S as TaskService
    participant PR as ProjectRepository
    participant TR as TaskRepository
    participant DB as SQLite

    U->>W: Preenche formulário da tarefa
    W->>R: POST /api/v1/projects/{id}/tasks
    R->>S: create_task(user_id, project_id, dados)
    S->>PR: is_member(project_id, user_id)
    PR->>DB: Consulta participação
    DB-->>PR: Resultado
    PR-->>S: bool
    alt Não é membro
        S-->>R: Erro de autorização
        R-->>W: HTTP 403
        W-->>U: Mensagem de acesso negado
    else É membro
        opt Responsável informado
            S->>PR: is_member(project_id, assigned_to_id)
            PR-->>S: bool
        end
        S->>S: Validar regras e definir status TODO
        S->>TR: create(Task)
        TR->>DB: INSERT Task
        DB-->>TR: Registro persistido
        TR-->>S: Task
        S-->>R: Task
        R-->>W: HTTP 201 + JSON
        W-->>U: Exibe tarefa no Kanban
    end
```

**Regra central:** `Task` é um objeto de dados. Quem verifica participação, define o estado inicial e coordena a gravação é `TaskService`. O repositório apenas consulta e persiste.

## 8. Sequência — calendário integrado

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuário
    participant W as Calendário Next.js
    participant R as CalendarRouter
    participant S as CalendarService
    participant PR as ProjectRepository
    participant TR as TaskRepository

    U->>W: Abre período no calendário
    W->>R: GET /api/v1/calendar?start=...&end=...
    R->>S: list_events(user_id, periodo)
    S->>PR: list_accessible_due_projects(user_id, periodo)
    PR-->>S: Projetos autorizados
    S->>TR: list_accessible_due_tasks(user_id, periodo)
    TR-->>S: Tarefas autorizadas
    S->>S: Mapear registros em eventos de calendário
    S-->>R: Eventos
    R-->>W: HTTP 200 + JSON
    W-->>U: Exibe entregas por data
```

`CalendarService` é um **serviço de leitura/agregação**, sem entidade, tabela ou repositório de calendário. Ele consulta os repositórios de projetos e tarefas e aplica os filtros de acesso.

## 9. Diagrama de classes — entidades anêmicas

```mermaid
classDiagram
    direction LR

    class User {
        +int id
        +string name
        +string email
        +string password_hash
        +datetime created_at
    }

    class Project {
        +int id
        +string name
        +string description
        +date due_date
        +int created_by_id
        +datetime created_at
    }

    class ProjectMember {
        +int project_id
        +int user_id
    }

    class Task {
        +int id
        +int project_id
        +int assigned_to_id
        +string title
        +string description
        +date due_date
        +TaskStatus status
        +datetime created_at
        +datetime updated_at
    }

    class TaskStatus {
        <<enumeration>>
        TODO
        IN_PROGRESS
        DONE
    }

    class CalendarEventType {
        <<enumeration>>
        PROJECT_DUE
        TASK_DUE
    }

    User "1" --> "0..*" Project : cria
    User "1" --> "0..*" ProjectMember : participa
    Project "1" --> "1..*" ProjectMember : possui
    Project "1" --> "0..*" Task : possui
    User "0..1" <-- "0..*" Task : responsável
    Task --> TaskStatus : status
```

**Observações:** `TaskStatus` é um enum de domínio e `CalendarEventType` é um enum de contrato de leitura do calendário, caso usado. `assigned_to_id` é opcional; `ProjectMember` possui chave composta. Modelos armazenam campos e relações, mas **não implementam métodos de negócio**.

## 10. Diagrama de classes — serviços e repositórios

```mermaid
classDiagram
    direction TB

    class AuthRouter {
        +register()
        +login()
        +logout()
        +me()
    }
    class ProjectRouter {
        +create_project()
        +list_projects()
        +add_member()
        +edit_project()
    }
    class TaskRouter {
        +create_task()
        +list_tasks()
        +edit_task()
        +change_status()
    }
    class CalendarRouter {
        +list_events()
    }

    class AuthService {
        +register(data)
        +authenticate(credentials)
        +get_current_user(token)
    }
    class UserService {
        +get_user(user_id)
    }
    class ProjectService {
        +create_project(actor_id, data)
        +list_accessible(actor_id)
        +edit_project(actor_id, project_id, data)
        +add_member(actor_id, project_id, email)
        +remove_member(actor_id, project_id, user_id)
    }
    class TaskService {
        +create_task(actor_id, project_id, data)
        +edit_task(actor_id, task_id, data)
        +change_status(actor_id, task_id, status)
    }
    class CalendarService {
        +list_events(actor_id, start, end)
    }

    class UserRepository {
        +find_by_email(email)
        +get_by_id(id)
        +create(user)
    }
    class ProjectRepository {
        +get_by_id(id)
        +list_by_member(user_id)
        +is_member(project_id, user_id)
        +create(project)
        +add_member(project_id, user_id)
    }
    class TaskRepository {
        +get_by_id(id)
        +list_by_project(project_id)
        +create(task)
        +save(task)
    }

    AuthRouter ..> AuthService
    ProjectRouter ..> ProjectService
    TaskRouter ..> TaskService
    CalendarRouter ..> CalendarService
    AuthService ..> UserRepository
    UserService ..> UserRepository
    ProjectService ..> ProjectRepository
    ProjectService ..> UserRepository
    ProjectService ..> TaskRepository
    TaskService ..> TaskRepository
    TaskService ..> ProjectRepository
    CalendarService ..> TaskRepository
    CalendarService ..> ProjectRepository
```

**Dependências:** `Router → Service → Repository → Model/DB`. `Service` concentra decisões e autorização. `Repository` concentra consulta e persistência. `Model` não possui `complete()`, `assign()` ou métodos semelhantes.

## 11. Diagrama entidade-relacionamento (ER)

```mermaid
erDiagram
    USER ||--o{ PROJECT : creates
    USER ||--o{ PROJECT_MEMBER : participates
    PROJECT ||--|{ PROJECT_MEMBER : has
    PROJECT ||--o{ TASK : contains
    USER o|--o{ TASK : assigned_to

    USER {
        int id PK
        string name
        string email UK
        string password_hash
        datetime created_at
    }

    PROJECT {
        int id PK
        string name
        string description
        date due_date
        int created_by_id FK
        datetime created_at
    }

    PROJECT_MEMBER {
        int project_id PK,FK
        int user_id PK,FK
    }

    TASK {
        int id PK
        int project_id FK
        int assigned_to_id FK
        string title
        string description
        date due_date
        string status
        datetime created_at
        datetime updated_at
    }
```

Relações: um usuário cria diversos projetos; projetos contêm membros e tarefas; cada tarefa pode ter zero ou um responsável. A unicidade do par (`project_id`, `user_id`) evita associações repetidas.

## 12. Estados do Kanban

```mermaid
stateDiagram-v2
    [*] --> TODO : tarefa criada
    TODO --> IN_PROGRESS : iniciar
    IN_PROGRESS --> DONE : concluir
    IN_PROGRESS --> TODO : devolver
    DONE --> IN_PROGRESS : reabrir
    TODO --> DONE : concluir diretamente
    DONE --> TODO : voltar a fazer
```

Esse diagrama descreve as opções simples do MVP: o usuário autorizado pode mover uma tarefa para qualquer um dos três estados, sem transições restritas.

## 13. Fluxo de responsabilidade e convenções de código

```mermaid
flowchart TD
    UI[Next.js e shadcn/ui] --> Client[Cliente HTTP tipado]
    Client --> Router[FastAPI Router]
    Router --> Schema[Pydantic schemas]
    Schema --> Service[Service aplica regras de negócio]
    Service --> Enum[Enums de domínio e constantes nomeadas]
    Service --> Repo[Repository consulta e persiste]
    Repo --> Model[SQLAlchemy models anêmicos]
    Model --> DB[(SQLite)]
```

- **shadcn/ui** é usado na camada de interface; não implementa autorização nem regras de negócio.
- **Enums** representam conjuntos semânticos fechados (por exemplo, `TaskStatus`); não devem ser usados como um contêiner genérico de constantes.
- **Constantes** de configuração ou limites podem ter escopo local, de módulo ou de classe, conforme o contexto.
- **Código sem comentários e sem docstrings explicativas.** As justificativas permanecem nos documentos e nomes de funções/tipos devem ser expressivos.
- **Modelos anêmicos** não implementam métodos de ação; serviços alteram seus atributos e coordenam os repositórios.

## 14. Referências e decisões

- **Requisitos acadêmicos:** PUC Goiás, *Proposta do Projeto Integrador III-B*, 2026, pp. 3–5.
- **Escopo funcional e regras:** `requisitos.md`.
- **Arquitetura, estrutura de pastas e endpoints:** `documentacao-tecnica.md`.
- **Decisão de design:** modelos ORM anêmicos; serviços com regras e autorização; repositórios de persistência; API única com módulos internos.
- **Ressalvas acadêmicas:** controle de leads solicitado pela Vorix Agência fica como melhoria futura.
