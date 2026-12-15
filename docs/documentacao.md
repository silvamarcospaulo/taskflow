# TaskFlow — Sistema Web de Gerenciamento de Projetos e Tarefas

**Pontifícia Universidade Católica de Goiás**

**Análise e Desenvolvimento de Sistemas — Projeto Integrador III-B**

**Marcos Paulo Silva — Goiânia, 2026**

## 1. CONTEXTUALIZAÇÃO DO PROJETO

### 1.1 Organização parceira

O projeto foi desenvolvido a partir de uma necessidade identificada junto à Vorix Agência, uma agência de marketing que atua com estratégia, conteúdo e performance. A organização apresenta seus serviços no site institucional https://vorixagencia.com.br/. O contato ocorreu com Lucas Guandallini, fundador da agência.

A necessidade considerada neste trabalho foi organizar os projetos atendidos pela agência, acompanhar suas atividades e visualizar responsáveis e prazos. Esse contexto orientou o desenvolvimento do TaskFlow, um sistema web de gerenciamento de projetos e tarefas.

### 1.2 Problema identificado e contato com a organização

Em conversa telefônica realizada em outubro de 2026, o fundador relatou a necessidade de uma ferramenta no formato Kanban para organizar o trabalho. Na ocasião, foi sugerido o Trello como alternativa disponível para uso imediato. A demanda também serviu de referência para definir a solução desenvolvida neste projeto.

O problema considerado foi a necessidade de centralizar as atividades dos projetos, identificar quem é responsável por cada tarefa, acompanhar o andamento do trabalho e consultar as datas de entrega.

### 1.3 Público beneficiado

A solução tem como público beneficiado a Vorix Agência e pequenas equipes que precisam organizar projetos, distribuir tarefas e acompanhar entregas. A contribuição esperada é facilitar o acesso às informações e a visualização do trabalho em andamento.

## 2. OBJETIVOS E SOLUÇÃO DESENVOLVIDA

### 2.1 Objetivo geral

Desenvolver um sistema web que permita organizar projetos, distribuir tarefas entre membros e acompanhar o andamento das atividades e seus prazos.

### 2.2 Objetivos específicos

Permitir cadastro e acesso autenticado; organizar projetos com descrição, prazo e membros; criar tarefas e definir seus responsáveis; acompanhar as atividades em um quadro Kanban; visualizar prazos em calendário; e armazenar as informações para consultas e atualizações posteriores.

### 2.3 Solução desenvolvida

O TaskFlow reúne projetos, membros, tarefas e prazos em uma aplicação acessada pelo navegador. Cada projeto possui um quadro com as etapas A fazer, Em andamento e Concluído. As tarefas podem ser movimentadas entre essas etapas, permitindo acompanhar visualmente o trabalho. O calendário complementa essa organização ao apresentar as datas de entrega.

## 3. DESENVOLVIMENTO DO PROJETO

### 3.1 Levantamento e definição do escopo

O levantamento inicial considerou a conversa com a organização parceira e as funcionalidades estabelecidas no enunciado da disciplina. A partir dessas informações, foram definidos os requisitos, as regras de acesso e os principais fluxos do sistema. O escopo concentrou-se em autenticação, projetos, membros, tarefas, Kanban e calendário.

### 3.2 Organização do desenvolvimento

O trabalho foi organizado em etapas de definição dos requisitos, modelagem dos dados, implementação das funcionalidades, construção da interface e verificação técnica. O planejamento registrou prioridades, responsabilidades e riscos relacionados ao prazo, ao crescimento do escopo e às permissões de acesso.

A implementação foi dividida por funcionalidades, mantendo a documentação de requisitos e os diagramas como apoio às decisões. As funcionalidades essenciais orientaram as prioridades, com atenção ao fluxo de criação de projetos, atribuição de tarefas e acompanhamento das entregas.

### 3.3 Tecnologias utilizadas

A interface foi construída com Next.js e TypeScript, utilizando Tailwind CSS e componentes shadcn/ui. O processamento das operações foi implementado em Python com FastAPI. Os dados são armazenados em SQLite, com SQLAlchemy para acesso ao banco e Alembic para controlar alterações em sua estrutura.

A configuração com Docker Compose permite iniciar a interface e o serviço de dados em conjunto. As instruções de configuração estão no arquivo README.md que acompanha o projeto.

### 3.4 Organização do sistema

O sistema separa a apresentação das telas, as regras de funcionamento e o armazenamento dos dados. O navegador acessa a interface; a interface solicita operações ao serviço da aplicação; e esse serviço consulta ou atualiza o banco de dados.

As verificações de permissão e as regras de negócio ficam nos serviços. As rotas recebem as solicitações, os repositórios consultam e persistem os registros, e os modelos descrevem os dados. Essa organização facilita a manutenção e permite testar operações de forma independente da interface.

## 4. FUNCIONALIDADES IMPLEMENTADAS

### 4.1 Cadastro e autenticação

O usuário pode criar uma conta informando nome, e-mail e senha. A interface realiza a autenticação após o cadastro, permitindo o acesso às funcionalidades privadas. As senhas são armazenadas de forma protegida, e o usuário pode encerrar sua sessão.

### 4.2 Projetos e membros

O usuário pode criar projetos com nome, descrição e prazo. O criador é associado automaticamente como membro e pode incluir outros usuários cadastrados. Somente os membros consultam o projeto. A edição das informações e o gerenciamento dos participantes ficam sob responsabilidade do criador.

### 4.3 Tarefas e responsáveis

Dentro de um projeto, os membros podem criar tarefas com título, descrição e prazo. Cada tarefa pode receber um responsável pertencente ao mesmo projeto. As informações podem ser atualizadas conforme o trabalho avança, mantendo o acompanhamento centralizado.

### 4.4 Quadro Kanban

O quadro organiza as tarefas nas colunas A fazer, Em andamento e Concluído. O usuário pode alterar a etapa selecionando o status ou arrastando o cartão para outra coluna. A mudança é armazenada no registro da tarefa e permanece disponível nos próximos acessos.

### 4.5 Calendário de entregas

O calendário apresenta os prazos dos projetos e das tarefas em uma visualização mensal. As datas são obtidas dos próprios registros do sistema, permitindo acompanhar as entregas sem cadastrar novamente as mesmas informações. Cada usuário visualiza os eventos dos projetos aos quais tem acesso.

## 5. TESTES E RESULTADOS

Na verificação técnica de 08/12/2026, foram executados cinco testes automatizados, todos aprovados. Eles verificaram os principais fluxos de cadastro, autenticação, projetos, membros, tarefas e calendário.

Os cenários incluíram acesso restrito, rejeição de consulta a projeto por usuário que não participa dele, atribuição de tarefa somente a membro do projeto, alteração de status, encerramento de sessão e rejeição de alteração com origem externa.

A compilação da interface foi concluída com sucesso, incluindo a verificação TypeScript, e os serviços foram iniciados com Docker. A página de acesso e a verificação de disponibilidade do serviço de dados responderam corretamente. Esses resultados registram as operações técnicas verificadas e os controles de acesso testados.

## 6. ACESSO AO PROJETO

Os arquivos do TaskFlow estão disponíveis em https://github.com/silvamarcospaulo/taskflow. O arquivo README.md apresenta os pré-requisitos e as instruções de configuração e execução.

Para executar com Docker, é necessário configurar o arquivo .env a partir do exemplo fornecido, definir um segredo próprio para a sessão e executar docker compose up --build na pasta do projeto. Com os serviços iniciados, a interface é acessada em http://localhost:3000.

O fluxo de demonstração compreende criar uma conta, cadastrar um projeto com prazo, incluir um membro, criar uma tarefa com responsável e data, movimentá-la no Kanban e consultar as entregas no calendário.

## 7. CONSIDERAÇÕES FINAIS

O TaskFlow transforma a necessidade levantada junto à Vorix Agência em uma solução funcional para organizar projetos e tarefas. O desenvolvimento permitiu aplicar conhecimentos de levantamento de requisitos, modelagem de dados, construção de interfaces, autenticação e testes.

Um dos principais cuidados foi manter as permissões coerentes entre projetos, membros e tarefas. A instalação das dependências e a preparação conjunta da interface e do serviço de dados também exigiram atenção para viabilizar a execução local.

A contribuição esperada é facilitar a visualização das atividades, dos responsáveis e das entregas. Como continuidade, a solução pode ser aprimorada a partir da avaliação dos usuários, com refinamentos de usabilidade e ampliação dos cenários de teste.

## 8. REFERÊNCIAS

PONTIFÍCIA UNIVERSIDADE CATÓLICA DE GOIÁS. Proposta do Projeto Integrador III-B. Goiânia, 2026. Material disponibilizado pela disciplina.

VORIX AGÊNCIA. Site institucional. Disponível em: https://vorixagencia.com.br/. Acesso em: 14 dez. 2026.
