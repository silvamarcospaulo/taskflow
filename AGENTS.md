# TaskFlow — Convenções para agentes e colaboradores

## Escopo

Implementar o TaskFlow conforme `docs/requisitos.md`, `docs/documentacao.md` e `docs/diagramas.md`, distinguindo requisitos do enunciado de decisões internas. A organização parceira é a Vorix Agência; registrar somente informações efetivamente obtidas na interação e não inventar evidências acadêmicas.

## Arquitetura

- Monorepo com `apps/web` (Next.js + TypeScript) e `apps/api` (Python + FastAPI).
- Frontend: Tailwind CSS e shadcn/ui. Adicionar componentes shadcn/ui em `apps/web/src/components/ui` e utilizá-los sempre que adequados.
- Backend: monólito modular com SQLite, SQLAlchemy, Alembic e Pydantic.
- Fluxo de responsabilidades: Router → Service → Repository → Model.
- Models SQLAlchemy anêmicos: somente atributos, relacionamentos e mapeamento. Regras de negócio, validações contextuais e permissões ficam nos Services.
- Schemas Pydantic validam formatos e contratos; Repositories só consultam e persistem.

## Qualidade do código

- Não escrever comentários de linha, comentários de bloco, anotações explicativas ou docstrings nos arquivos de implementação/configuração. Usar Markdown para documentação.
- Criar enums tipados para conjuntos fechados de valores de domínio, não para constantes arbitrárias.
- Evitar números e strings mágicas quando tenham significado de negócio, configuração, segurança ou integração.
- Preferir constantes nomeadas no menor escopo útil: local, módulo ou classe de constantes, conforme a coesão.
- Em Python, preferir `StrEnum` para enums persistidos como texto; em TypeScript, usar enums de string consistentes com a API.
- Manter tipagem forte, nomes descritivos, funções focadas e regras sem duplicação entre API e frontend.
- Não acrescentar dependências, módulos ou infraestrutura fora do escopo sem motivo claro.
- Criar testes para services, autorização, endpoints e fluxos essenciais.

## Domínio

- `TaskStatus`: `TODO`, `IN_PROGRESS`, `DONE`.
- `CalendarEventType`, se necessário: `PROJECT_DUE`, `TASK_DUE`.
- Projetos têm criador, prazo e membros; tarefas pertencem a um projeto e têm prazo e responsável opcional.
- Apenas membros podem consultar projetos e tarefas. Apenas o criador gerencia membros e edita o projeto.
- Calendário usa dados persistidos de projetos e tarefas, sem entidade própria.

## Entrega

- Manter os Markdown atualizados quando os contratos ou a arquitetura mudarem.
- Incluir README reprodutível, testes e instruções de configuração sem segredos.
- Não afirmar que uma funcionalidade está pronta sem implementá-la e verificá-la.
