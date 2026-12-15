# TaskFlow — Documentação do Projeto

**Projeto Integrador III-B | PUC Goiás | Análise e Desenvolvimento de Sistemas**
**Autor:** Marcos Paulo Silva
**Versão:** 1.2 — revisão da implementação e da gestão
**Revisão:** 08/12/2026 | **Prazo do enunciado:** 07/12/2026

## 1. Resumo

O TaskFlow é um sistema web para pequenas equipes organizarem projetos, membros, tarefas e prazos. Implementa cadastro e autenticação, projetos com prazo, associação de membros, tarefas com responsável opcional, quadro Kanban e calendário interno de entregas.

A solução foi desenvolvida a partir da necessidade da Vorix Agência registrada na seção 2. O código está implementado e a execução com Docker foi verificada neste computador. Isso não comprova implantação na organização parceira, adoção pela equipe ou impacto organizacional medido.

Esta revisão descreve o sistema existente e distingue implementação, verificação técnica e entregáveis acadêmicos. O vídeo, a conferência manual completa da interface nesta revisão e a confirmação de acesso do avaliador permanecem pendentes.

## 2. Contextualização extensionista

### 2.1 Organização parceira

A organização registrada no levantamento é a **Vorix Agência**, agência de marketing focada em estratégia, conteúdo e performance. O interlocutor é **Lucas Guandallini**, fundador.

- Site institucional: <https://vorixagencia.com.br/> (endereço atualizado em 14/12/2026).
- Instagram informado: <https://instagram.com/vorixagencia>.

### 2.2 Problema identificado

Segundo o registro da conversa com o fundador, a agência precisava controlar os projetos atendidos e os leads, e solicitou indicação de uma ferramenta Kanban. O TaskFlow atende à parte de organização de projetos e tarefas: centraliza atividades, responsáveis, andamento e datas de entrega. O controle de leads não foi implementado.

### 2.3 Solução

Centralizar projetos, membros, tarefas e datas de entrega em um sistema web com Kanban e calendário.

### 2.4 Objetivo geral

Disponibilizar uma aplicação web simples para organizar e acompanhar atividades de projetos.

### 2.5 Objetivos específicos

Permitir acesso autenticado, definir projetos e membros, atribuir tarefas, acompanhar sua conclusão no Kanban e consultar prazos em calendário.

### 2.6 Público beneficiado

A Vorix Agência é a beneficiária prevista. Pequenas equipes e agências com necessidade semelhante também podem utilizar o sistema. Não foi apresentada evidência de uso efetivo pela organização ou de melhoria quantitativa de seus processos.

### 2.7 Registro da interação com a organização parceira

| Item | Informação já registrada no projeto |
|---|---|
| Organização | Vorix Agência |
| Interlocutor | Lucas Guandallini, fundador |
| Data | Outubro de 2026, sem dia informado |
| Forma | Ligação telefônica |
| Demanda | Indicação de ferramenta Kanban e controle de projetos e leads |
| Encaminhamento imediato | Sugestão do Trello como solução disponível |
| Uso no projeto | Definição do escopo de projetos, membros, tarefas, Kanban e calendário |
| Limite do atendimento | Controle de leads mantido como melhoria futura |
| Autorização | O registro anterior informa autorização para citar organização e fundador |

O relato também consta da [atividade de levantamento nº 1](https://github.com/silvamarcospaulo/taskflow/issues/1). A revisão preserva esse relato; não acrescenta entrevista, assinatura, gravação, homologação ou evidência de implantação que não tenha sido fornecida.

## 3. Escopo e funcionalidades implementadas

| Exigência do enunciado | Comportamento implementado | Evidência no código |
|---|---|---|
| Cadastro e autenticação | Cadastro com nome, e-mail e senha; entrada, saída e identificação de sessão; acesso privado | `apps/api/app/modules/auth`, `apps/web/src/features/auth` |
| Projetos, prazos e membros | Criar, listar e editar projetos; definir prazo; adicionar e remover membros cadastrados | `apps/api/app/modules/projects`, `apps/web/src/features/projects` |
| Gestão de tarefas | Criar, editar, atribuir e consultar tarefas; alterar status e concluir | `apps/api/app/modules/tasks`, `apps/web/src/features/tasks` |
| Kanban | A fazer, Em andamento e Concluído; alteração por seleção ou arrastar cartão | `apps/web/src/features/tasks/task-board.tsx` |
| Calendário | Navegação mensal e visualização dos prazos de projetos e tarefas permitidos ao usuário | `apps/api/app/modules/calendar`, `apps/web/src/app/calendar/page.tsx` |

O calendário consulta os mesmos registros persistidos usados em projetos e tarefas. O enunciado não identifica um fornecedor externo; a decisão do projeto foi oferecer calendário interno. As contagens do Kanban e de projetos são complementares às funções mínimas.

Ficam fora desta versão: controle de leads, convites por e-mail, comentários, anexos, notificações, integração com calendários externos, cobrança, aplicativo móvel e exclusão de projetos ou tarefas.

## 4. Tecnologias e arquitetura

| Camada | Tecnologia e responsabilidade |
|---|---|
| Interface | Next.js, TypeScript, Tailwind CSS e componentes shadcn/ui em `apps/web/src/components/ui` |
| Serviço de aplicação | FastAPI, organizado em módulos de autenticação, usuários, projetos, tarefas e calendário |
| Contratos | Pydantic para formatos de entrada e saída |
| Persistência | SQLite, SQLAlchemy e migrações Alembic |
| Autenticação | Senhas com Argon2 e sessão JWT em cookie HttpOnly |
| Testes | pytest e cliente HTTP em banco SQLite isolado |
| Execução local | Docker Compose, com serviços web e api e volume para os dados |

O projeto contém duas aplicações em `apps/web` e `apps/api`. O backend é um monólito modular: módulos no mesmo serviço e banco, com fluxo **Router → Service → Repository → Model**. Os modelos descrevem dados e relações; os serviços verificam regras e permissões; os repositórios fazem consultas e persistência. O calendário é uma consulta agregada, sem tabela própria.

### 4.1 Organização dos arquivos

```text
taskflow/
├── apps/
│   ├── api/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   ├── db/
│   │   │   └── modules/{auth,users,projects,tasks,calendar}/
│   │   ├── alembic/
│   │   ├── tests/
│   │   └── pyproject.toml
│   └── web/
│       └── src/
│           ├── app/{login,register,projects,calendar}/
│           ├── components/{ui,layout}/
│           ├── features/{auth,projects,tasks}/
│           └── lib/
├── docs/
│   ├── requisitos.md
│   ├── documentacao.md
│   ├── diagramas.md
│   ├── gestao.md
│   └── evidencias/2026-12-08/
├── docker-compose.yml
├── .env.example
└── README.md
```

### 4.2 Convenções internas

As decisões internas incluem TypeScript com tipagem estrita, enums de domínio coerentes entre frontend e backend, modelos anêmicos, regras nos serviços, constantes nomeadas e componentes shadcn/ui. Explicações ficam nos documentos Markdown, sem comentários explicativos nos arquivos de implementação/configuração. Essas convenções não são tecnologias impostas pelo enunciado.

## 5. Dados e regras de acesso

| Entidade | Dados principais |
|---|---|
| User | Nome, e-mail único normalizado, senha protegida e data de criação |
| Project | Nome, descrição, prazo, criador e data de criação |
| ProjectMember | Associação única entre projeto e usuário |
| Task | Projeto, título, descrição, prazo, responsável opcional, status e datas de criação/atualização |

- O criador é adicionado automaticamente como membro do projeto.
- Apenas membros consultam o projeto, suas tarefas e seus eventos no calendário.
- Apenas o criador edita o projeto ou gerencia seus membros.
- Membros podem criar e editar tarefas, atribuindo-as somente a membros do mesmo projeto.
- O criador não pode ser removido. Membros com tarefas atribuídas precisam ser desatribuídos antes da remoção.
- Os status são `TODO`, `IN_PROGRESS` e `DONE`. Qualquer transição entre esses estados é permitida.
- Datas de prazo são datas civis sem horário; timestamps técnicos usam UTC.

## 6. Contratos de comunicação e segurança

Prefixo implementado: `/api/v1`. A documentação interativa está em <http://localhost:8000/docs> durante a execução local.

| Método | Rota sem prefixo | Finalidade |
|---|---|---|
| POST | `/auth/register` | Cadastro |
| POST | `/auth/login` | Autenticação |
| POST | `/auth/logout` | Encerramento de sessão |
| GET | `/auth/me` | Usuário da sessão |
| GET / POST | `/projects` | Listagem / criação |
| GET / PATCH | `/projects/{project_id}` | Consulta / edição |
| GET / POST | `/projects/{project_id}/members` | Listagem / inclusão de membros |
| DELETE | `/projects/{project_id}/members/{user_id}` | Remoção de membro |
| GET / POST | `/projects/{project_id}/tasks` | Listagem / criação de tarefas |
| PATCH | `/tasks/{task_id}` | Edição de tarefa |
| PATCH | `/tasks/{task_id}/status` | Mudança de status |
| GET | `/calendar?start=YYYY-MM-DD&end=YYYY-MM-DD` | Prazos acessíveis no período |

O cadastro e o login são públicos. As demais operações da tabela exigem sessão. A interface faz login após o cadastro. O cookie é HttpOnly, usa SameSite=Lax e tem expiração configurável. O backend valida permissões e rejeita origens externas informadas em operações de alteração.

A execução verificada é local. Para implantação externa, são necessários HTTPS, cookie seguro, segredo próprio e revisão da configuração de origens e proteção contra requisições indevidas. Não há evidência de implantação pública nesta revisão.

## 7. Metodologia e gestão

A documentação original propõe desenvolvimento incremental em ciclos curtos. O quadro consultado organiza atividades por responsável, etapa, status e prazo, e inclui um registro de riscos. A existência desses campos comprova a organização do trabalho, mas não permite afirmar que foram realizadas reuniões, sprints ou acompanhamento contínuo sem seus registros.

- **Autor e responsável atribuído às 14 atividades:** Marcos Paulo Silva (`silvamarcospaulo`).
- **Quadro consultado:** <https://github.com/users/silvamarcospaulo/projects/3>.
- **Arquivos compartilhados:** <https://github.com/silvamarcospaulo/taskflow>.
- **Resultado em 08/12/2026:** 9 atividades concluídas, 3 a fazer, 1 em andamento e 1 no backlog.
- **Etapas disponíveis:** levantamento, planejamento, desenvolvimento, testes, entrega e evolução.

A [conferência das evidências de gestão](gestao.md) contém fontes, responsáveis, prazos, riscos e ações recomendadas. A cópia dos dados consultados está em [evidencias/2026-12-08](evidencias/2026-12-08/).

### 7.1 Cronograma original e limites da evidência

| Período planejado | Resultado previsto |
|---|---|
| 03–08/11/2026 | Escopo, requisitos, diagramas e preparação |
| 09–15/11/2026 | Banco, autenticação e serviços |
| 16–22/11/2026 | Projetos, membros, tarefas e Kanban |
| 23–30/11/2026 | Calendário, validações, testes e interface |
| 01–07/12/2026 | Revisão, documentação, vídeo e entrega |

Essas datas representam o planejamento original, não uma declaração de execução nas respectivas semanas. No quadro, atividades nº 2–9 têm prazo em 03/11/2026, divergente dessas janelas. Os registros nº 1–9 foram encerrados em 03/11/2026 no horário de Brasília. Essa concentração não demonstra, sozinha, acompanhamento ao longo das semanas; os registros históricos precisam ser preservados e contextualizados.

### 7.2 Riscos e decisões

| Risco registrado | Tratamento registrado |
|---|---|
| Crescimento de escopo | Priorizar requisitos essenciais |
| Falta de tempo | Priorizar fluxo completo e testes mínimos |
| Falhas de autorização | Testar usuários membros e não membros |
| Demanda por leads além do escopo | Registrar como melhoria futura |

A revisão identificou também pendências de acesso do avaliador, divergência de datas, ausência de atividade específica para o vídeo e comprovação incompleta da verificação manual. Elas são detalhadas em `gestao.md`; não foram criados registros retroativos.

## 8. Verificação técnica e demonstração

### 8.1 Resultados observados nesta sessão

| Verificação | Resultado observado | Limite |
|---|---|---|
| Preparação com `docker compose up -d --build` | Serviços construídos e iniciados | Não comprova instalação sem Docker |
| Compilação da interface | Next.js compilou e concluiu a checagem TypeScript | Lint não executado nesta revisão |
| Serviço de dados | `/health` respondeu `200` com `{"status":"ok"}` | Verificação de disponibilidade |
| Página de acesso | `/login` respondeu `200` | Não substitui teste completo no navegador |
| Testes automatizados | `5 passed, 1 warning in 0.86s` | Cobertura existente de endpoints; não é uma suíte visual |

Os testes de `apps/api/tests/test_flows.py` verificam cadastro, login, validações, acesso restrito, gestão de membros, atribuição de tarefas, mudança de status e calendário, incluindo tentativa de acesso por usuário externo. A execução utilizou um contêiner temporário com os testes montados em leitura e banco isolado, preservando os dados da aplicação.

Foi observado um aviso de descontinuação no cliente de testes da dependência Starlette. Nenhum dos cinco testes falhou. Os comandos e os resultados estão no [registro técnico](evidencias/2026-12-08/verificacao.md).

A atividade nº 9 relata testes manuais concluídos anteriormente. Esse é um relato existente do quadro; nesta revisão não foi reexecutado o fluxo completo no navegador nem foram produzidas suas capturas.

### 8.2 Roteiro para conferência manual

1. Cadastrar dois usuários e entrar com o primeiro.
2. Criar projeto com prazo e incluir o segundo usuário como membro.
3. Criar tarefa atribuída ao membro, com prazo.
4. Mover a tarefa entre as três colunas e recarregar para conferir persistência.
5. Conferir os prazos do projeto e da tarefa no calendário.
6. Conferir restrições com usuário que não pertence ao projeto.
7. Sair e confirmar que as páginas privadas exigem autenticação.

## 9. Desafios, limitações e melhorias

A preparação da interface dependia da instalação dos pacotes, pendência registrada na versão anterior. Nesta sessão a instalação e a compilação foram concluídas. A separação entre usuários e projetos foi verificada pelos testes de autorização existentes.

O quadro mantém aberta a atividade nº 10 sobre instalação local da aplicação Python. Essa falha não foi reproduzida nesta revisão e a execução com Docker não comprova sua resolução. Recomenda-se Docker para a demonstração já verificada, mantendo a instalação alternativa identificada como pendente.

As principais melhorias são controle de leads, documentação visual dos fluxos, revisão da instalação sem Docker e eventual implantação externa. Não foram medidos desempenho sob carga, impacto na organização ou adoção pelos usuários da parceira.

## 10. Entregáveis e situação da entrega

| Entregável | Situação em 08/12/2026 |
|---|---|
| Caracterização, problema, objetivos e beneficiários | Registrados na seção 2 |
| Registro de interação com a parceira | Relato preservado; sem nova validação junto à organização |
| Sistema e instruções | Código disponível neste computador; execução Docker verificada; instruções no README |
| Gestão do projeto | Quadro consultado e evidências arquivadas; inconsistências listadas em `gestao.md` |
| Documentação | Revisada nesta data para refletir implementação e limites de verificação |
| Acesso para avaliação | Arquivos compartilhados e quadro privados; acesso do avaliador não confirmado |
| Capturas e demonstração manual completa | Não produzidas nesta revisão |
| Vídeo de aproximadamente cinco minutos | Não localizado nos arquivos do projeto; gravação não comprovada |
| Submissão acadêmica | Não verificada; prazo informado no enunciado: 07/12/2026 |

### 10.1 Roteiro sugerido do vídeo

| Tempo | Conteúdo |
|---|---|
| 0:00–0:40 | Parceira, problema e objetivo |
| 0:40–1:15 | Quadro de gestão e acompanhamento |
| 1:15–2:05 | Acesso, projetos, prazos e membros |
| 2:05–3:25 | Tarefas e movimentação no Kanban |
| 3:25–4:05 | Calendário de prazos |
| 4:05–5:00 | Desafios, limitações e melhorias futuras |

## 11. Referências e documentos relacionados

- PUC Goiás. *Proposta do Projeto Integrador III-B*. Goiânia, 2026. Seções 2.1–2.4 e 3; páginas físicas 4–6 do PDF fornecido (numeração interna 3–5).
- [Requisitos e critérios de aceite](requisitos.md).
- [Diagramas de arquitetura e fluxos](diagramas.md).
- [Conferência das evidências de gestão](gestao.md).
- [Instruções de execução](../README.md).
