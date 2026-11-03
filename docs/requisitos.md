# TaskFlow — Especificação de Requisitos

**Projeto:** Sistema Web de Gerenciamento de Projetos e Tarefas  
**Disciplina:** Projeto Integrador III-B — Análise e Desenvolvimento de Sistemas — PUC Goiás  
**Versão:** 1.1 (convenções de implementação)  
**Data:** 03/11/2026  
**Prazo acadêmico:** 07/12/2026  
**Status:** código MVP gerado. Backend com testes automatizados; frontend com validação sintática, build completo pendente da instalação de dependências Node.

> **Origem e conformidade:** os requisitos acadêmicos foram extraídos da *Proposta do Projeto Integrador III-B* (PUC Goiás, 2026, páginas 3–5). Os detalhamentos técnicos, regras de negócio e critérios de aceite são decisões do projeto, não transcrições do enunciado. A organização parceira é a **Vorix Agência**, representada pelo fundador Lucas Guandallini; a interação está registrada na seção 2.7 de `documentacao.md`.

## 1. Visão geral

O TaskFlow é uma aplicação web para pequenas equipes organizarem projetos, responsáveis, atividades e prazos. A necessidade foi identificada junto à Vorix Agência, agência de marketing que precisa controlar os projetos que atende e pediu a indicação de uma ferramenta Kanban para organizar esse trabalho.

**Objetivo geral:** disponibilizar um sistema simples, com autenticação, gestão de projetos e membros, gestão de tarefas, quadro Kanban e calendário de vencimentos.

**Público-alvo:** a Vorix Agência e, de forma mais ampla, pequenas equipes e agências que necessitam acompanhar projetos, responsáveis e prazos.

## 2. Escopo e perfis

### 2.1 Escopo mínimo (MVP)

- Cadastro de usuário, login, identificação de sessão e logout.
- Criação, listagem e edição básica de projetos, com data de prazo.
- Inclusão e listagem de membros cadastrados em cada projeto.
- Criação, edição, listagem, atribuição e conclusão de tarefas.
- Quadro Kanban com colunas **A fazer**, **Em andamento** e **Concluído**.
- Calendário interno integrado às datas de vencimento de tarefas e projetos.
- Uma interface simples e responsiva com navegação entre projetos, Kanban e calendário, usando **shadcn/ui + Tailwind CSS**.

### 2.2 Atores

| Ator | Descrição |
|---|---|
| Visitante | Pessoa não autenticada; pode se cadastrar ou entrar no sistema. |
| Usuário autenticado | Pode criar projetos e acessar aqueles dos quais é membro. |
| Criador do projeto | Usuário autenticado que criou o projeto; também pode gerenciar seus membros. |

Não haverá perfis corporativos, hierarquia de cargos ou permissões granulares no MVP.

### 2.3 Fora de escopo

Assinaturas e pagamentos, multi-tenancy por organização, convites por e-mail, comentários, anexos, notificações, chat, aplicativo mobile, auditoria avançada, dashboards analíticos complexos e integrações externas com calendário (a última poderá ser revista se o professor exigir). O **controle de leads**, também solicitado pela Vorix Agência, fica registrado como melhoria futura.

## 3. Requisitos funcionais (RF)

A coluna **Fonte** distingue o mínimo do enunciado de decisões que detalham a implementação.

| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| RF01 | Cadastrar usuário com nome, e-mail e senha | Alta | Enunciado: cadastro |
| RF02 | Autenticar usuário e restringir funcionalidades privadas | Alta | Enunciado: autenticação e acesso controlado |
| RF03 | Permitir encerrar a sessão | Alta | Detalhamento técnico |
| RF04 | Criar projeto com nome, descrição e prazo | Alta | Enunciado: criação de projetos e prazos |
| RF05 | Listar projetos acessíveis ao usuário | Alta | Detalhamento necessário |
| RF06 | Editar dados básicos de um projeto | Média | Complementar |
| RF07 | Adicionar membros cadastrados a um projeto | Alta | Enunciado: atribuição de membros |
| RF08 | Criar tarefas vinculadas a um projeto | Alta | Enunciado: criação de tarefas |
| RF09 | Definir responsável, descrição e vencimento da tarefa | Alta | Enunciado: atribuição e acompanhamento, detalhado |
| RF10 | Listar e consultar tarefas do projeto | Alta | Enunciado: acompanhamento |
| RF11 | Editar tarefa e alterar seu responsável | Alta | Complementar para gestão |
| RF12 | Alterar status da tarefa e marcá-la como concluída | Alta | Enunciado: acompanhamento e conclusão |
| RF13 | Exibir tarefas no quadro Kanban com três colunas | Alta | Enunciado: Kanban |
| RF14 | Mover tarefa entre colunas, persistindo seu status | Alta | Detalhamento do Kanban |
| RF15 | Exibir prazos de tarefas e projetos no calendário | Alta | Enunciado: integração com calendário |
| RF16 | Exibir resumo simples de atividades (totais por status) | Baixa | Complementar; somente se houver tempo |

**Nota sobre RF15:** o enunciado diz «integração com calendário», sem nomear um provedor. O MVP assume um calendário **interno**, alimentado pelos prazos cadastrados. **É necessário confirmar** se o docente aceita esse entendimento ou requer integração externa.

## 4. Regras de negócio (RN)

| ID | Regra | Aplicação |
|---|---|---|
| RN01 | E-mail de usuário é obrigatório e único, comparado de forma normalizada. | Cadastro |
| RN02 | A senha nunca será armazenada em texto puro. | Cadastro/autenticação |
| RN03 | Endpoints de projetos e tarefas exigem autenticação válida. | Segurança |
| RN04 | O criador de um projeto é automaticamente registrado como seu membro. | Projetos |
| RN05 | Apenas membros podem consultar um projeto e suas tarefas. | Autorização |
| RN06 | Apenas o criador pode editar dados do projeto e adicionar/remover membros. | Autorização |
| RN07 | Só podem ser adicionados como membros usuários previamente cadastrados. | Projetos |
| RN08 | O criador não pode ser removido da lista de membros. | Projetos |
| RN09 | Toda tarefa pertence a exatamente um projeto. | Tarefas |
| RN10 | O responsável de uma tarefa, quando informado, deve ser membro do projeto. | Tarefas |
| RN11 | Membros podem criar, editar e mudar status das tarefas do projeto. | Tarefas |
| RN12 | Os estados válidos são `TODO`, `IN_PROGRESS` e `DONE`. | Kanban |
| RN13 | Mudar o status no Kanban deve atualizar o mesmo registro usado em listas e calendário. | Kanban |
| RN14 | Datas de vencimento são datas civis (`YYYY-MM-DD`), sem horário no MVP. | Calendário |
| RN15 | O calendário mostra somente dados de projetos que o usuário pode acessar. | Calendário |
| RN16 | A remoção de membros responsáveis por tarefas requer desatribuir essas tarefas antes, ou será rejeitada. | Consistência |

**Simplificação intencional:** qualquer status válido pode ser escolhido a partir de qualquer outro status; não há workflow rígido de transições. Excluir projeto/usuário ou tarefa não faz parte do MVP, evitando regras de exclusão em cascata.

## 5. Requisitos não funcionais (RNF)

Estes requisitos são **propostos pelo projeto**, pois o PDF não apresenta uma lista própria de RNFs.

| ID | Categoria | Requisito verificável |
|---|---|---|
| RNF01 | Arquitetura | Manter um monorepo com `apps/web` (Next.js) e `apps/api` (FastAPI), sendo a API um monólito modular. |
| RNF02 | Separação de responsabilidades | Modelos de persistência anêmicos; regras de negócio e autorização nos serviços; acesso a dados nos repositórios. |
| RNF03 | Segurança | Senhas com hash seguro; autenticação por JWT em cookie HttpOnly; rotas privadas com validação de identidade e permissão. |
| RNF04 | Segurança web | Aplicar `SameSite` no cookie; em produção usar `Secure`/HTTPS e proteção adequada contra CSRF em operações mutáveis. |
| RNF05 | Persistência | Persistir usuários, projetos, membros e tarefas em SQLite via SQLAlchemy, com migrações Alembic. |
| RNF06 | Validação | Validar entrada e saída com Pydantic e mensagens de erro compreensíveis. |
| RNF07 | Usabilidade | Disponibilizar feedback para criação, edição, carregamento, erro e operações negadas. |
| RNF08 | Responsividade | Formulários, navegação, Kanban e calendário utilizáveis em desktop e celular. |
| RNF09 | Compatibilidade | Executar nas versões estáveis atuais dos principais navegadores. |
| RNF10 | Testabilidade | Testar os principais serviços e endpoints com pytest; testar os fluxos essenciais manualmente na interface. |
| RNF11 | Manutenibilidade | Código separado por módulos, tipagem de frontend e interfaces HTTP documentadas no OpenAPI do FastAPI. |
| RNF12 | Instalação | Disponibilizar `.env.example`, migrações e README com passos para executar localmente as duas aplicações. |
| RNF13 | Escopo operacional | Execução local sem serviços pagos, filas, cache distribuído ou infraestrutura de microsserviços. |
| RNF14 | Componentes de interface | Utilizar componentes **shadcn/ui** como padrão no frontend Next.js, integrados ao Tailwind CSS e respeitando acessibilidade. |
| RNF15 | Estilo do código | Não inserir comentários (`//`, `/* */`, `#`) nem docstrings explicativas nos arquivos de código; registrar decisões e instruções nos documentos Markdown. |
| RNF16 | Tipos fechados | Representar conjuntos finitos de valores de domínio com enums tipados, como `TaskStatus`; manter os valores HTTP e persistidos consistentes com o frontend. |
| RNF17 | Constantes nomeadas | Evitar números e strings mágicas: extrair valores de regra, configuração, limites e chaves reutilizados para constantes locais, de módulo ou de classe conforme o escopo. |
| RNF18 | Uso criterioso de enums | Não transformar constantes arbitrárias em enums: usar enums somente para conjuntos semânticos fechados; usar constantes imutáveis para limites, nomes fixos e configurações. |

Não há metas numéricas de disponibilidade, concorrência ou tempo de resposta impostas pelo documento da disciplina; evitam-se garantias de desempenho não medidas.

### 5.1 Convenções técnicas verificáveis

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS e componentes shadcn/ui para formulários, botões, diálogos, tabelas e feedback; evitar reconstruir componentes disponíveis sem motivo.
- **Código sem comentários:** a ausência de comentários se aplica aos arquivos de implementação e configuração sob nosso controle; documentação, README, requisitos e diagramas permanecem em Markdown.
- **Enums por domínio:** `TaskStatus` contém `TODO`, `IN_PROGRESS` e `DONE`. Se o contrato de calendário distinguir tipos de entrega, usar `CalendarEventType` com `PROJECT_DUE` e `TASK_DUE`.
- **Constantes:** prazo de expiração do JWT, nome do cookie, prefixo de API, limites de paginação e mensagens-chave devem ter identificadores explícitos. Literais fundamentais da linguagem, como `0` e `1` usados em índices ou incrementos, não precisam de abstração artificial.
- **Responsabilidades:** modelos ORM e schemas descrevem dados; routers expõem endpoints; serviços decidem regras e autorização; repositórios acessam o banco. Nenhuma regra de negócio em componentes React ou models anêmicos.
- **Aceite:** revisar código e testes quanto a valores mágicos, coerência de enums, componentes shadcn/ui e ausência de comentários antes da entrega.

## 6. Critérios de aceite por funcionalidade

### CA01 — Cadastro e login (RF01–RF03)

- **Dado** um e-mail não registrado, **quando** o visitante se cadastra com dados válidos, **então** o usuário é persistido.
- **Dado** um usuário cadastrado, **quando** informa credenciais corretas, **então** obtém uma sessão válida.
- Credenciais incorretas não devem autenticar; usuário sem sessão não acessa endpoints privados.
- Ao sair, o cookie de sessão é removido do navegador.

### CA02 — Projetos e membros (RF04–RF07)

- Um usuário autenticado cria projeto com nome e prazo; o projeto aparece em sua listagem.
- O criador é automaticamente membro.
- O criador pode vincular outro usuário já cadastrado ao projeto.
- Usuário que não é membro não consegue consultar o projeto nem suas tarefas.

### CA03 — Tarefas e Kanban (RF08–RF14)

- Membro cria tarefa com título, data de vencimento e projeto.
- A tarefa inicia em `TODO`, aparece em **A fazer** e pode ser atribuída a membro do mesmo projeto.
- Alterar para `IN_PROGRESS` move a tarefa para **Em andamento**.
- Alterar para `DONE` move a tarefa para **Concluído** e a mudança persiste após recarregar a página.
- Atribuir tarefa a usuário fora do projeto deve ser rejeitado.

### CA04 — Calendário (RF15)

- Um projeto/tarefa com prazo definido aparece na data correspondente.
- O calendário lê as mesmas informações persistidas das tarefas/projetos; não existe cadastro paralelo.
- Usuário não vê eventos de projetos aos quais não pertence.
- A interpretação de calendário **interno** permanece sujeita à validação docente.

### CA05 — Resumo (RF16, opcional)

- A tela apresenta quantidades de tarefas por status dos projetos acessíveis ao usuário.
- Os totais mudam ao atualizar o status das tarefas.

## 7. Rastreabilidade com o enunciado

| Exigência do PDF | Implementação prevista | Critério/artefato |
|---|---|---|
| Cadastro e autenticação | RF01–RF03 | CA01 |
| Projetos, prazos e membros | RF04–RF07 | CA02 |
| Criação, atribuição, acompanhamento e conclusão de tarefas | RF08–RF12 | CA03 |
| Quadro Kanban | RF13–RF14 | CA03 |
| Integração com calendário | RF15 | CA04, com ressalva de interpretação |
| Organização real e problema identificado | Vorix Agência: controle de projetos e leads | `documentacao.md`, seções 2.1 e 2.2 |
| Registro de interação com parceiro | Ligação com o fundador, outubro de 2026 | `documentacao.md`, seção 2.7 |
| Planejamento, riscos, prazos e responsabilidades | GitHub Projects + documentação | Evidências de gestão |
| Link de ferramenta de gestão | URL do quadro | Entregável acadêmico |
| Projeto desenvolvido | Repositório Git acessível ao avaliador | Entregável acadêmico |
| Documento final | `documentacao.md` atualizado com evidências | Entregável acadêmico |
| Vídeo de aproximadamente 5 minutos | Roteiro e gravação da demonstração | Entregável acadêmico |

## 8. Entregáveis, verificações e pendências

### Artefatos a entregar

- [ ] Documento de contextualização, problema, objetivos e beneficiários.
- [ ] Evidência do planejamento e link para o GitHub Projects (ou ferramenta equivalente).
- [ ] Protótipo navegável ou sistema web demonstrável com todas as funções mínimas.
- [ ] Repositório Git acessível à avaliação, preferencialmente GitHub/GitLab.
- [ ] Documentação final: metodologia, gestão, arquitetura, funcionalidades implementadas e desafios.
- [ ] Gravação de aproximadamente 5 minutos demonstrando a solução, a necessidade atendida, desafios e possíveis melhorias.

### Pendências explícitas

1. **Controle de leads:** solicitado pela Vorix Agência e fora do MVP; registrado como melhoria futura.
2. **Calendário:** confirmar se visualização interna integrada basta ou se integração com calendário externo é obrigatória.
3. **Evidências de gestão:** criar e manter quadro real no GitHub Projects; sua mera previsão neste documento não substitui o link e o histórico.

**Referência principal:** PONTIFÍCIA UNIVERSIDADE CATÓLICA DE GOIÁS. *Proposta do Projeto Integrador III-B*. Goiânia, 2026, pp. 3–5. Material fornecido para a disciplina.
