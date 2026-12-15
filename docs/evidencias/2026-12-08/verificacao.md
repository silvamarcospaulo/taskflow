# Registro técnico da sessão

**Registro:** 08/12/2026. Resultados observados nesta conversa ao iniciar e conferir o TaskFlow. Este documento transcreve os resultados relevantes; não é uma gravação completa do terminal nem uma validação visual da interface.

## 1. Execução e compilação

Comando utilizado na raiz:

```bash
docker compose up -d --build
```

Resultados observados:

```text
Compiled successfully in 18.6s
Finished TypeScript in 4.5s
Generating static pages using 7 workers (7/7)
Container taskflow-api-1 Started
Container taskflow-web-1 Started
```

A compilação ocorreu durante a sessão de inicialização de 07–08/12/2026. O resultado não equivale a execução de lint ou de testes manuais.

## 2. Disponibilidade

```bash
docker compose ps
curl -fsS http://localhost:8000/health
curl -s -o /tmp/taskflow-login.html -w 'Página de acesso: %{http_code}\n' http://localhost:3000/login
```

O estado dos serviços era `Up`. A saúde respondeu `{"status":"ok"}` com HTTP 200. A página de acesso respondeu HTTP 200. Os logs indicaram aplicação inicializada e interface pronta.

## 3. Testes automatizados

Comando utilizado, em contêiner temporário separado dos serviços em execução:

```bash
docker run --rm -v "$PWD/apps/api/tests:/app/tests:ro" taskflow-api sh -c 'pip install -q pytest httpx && pytest -q'
```

Resultado:

```text
.....                                                                    [100%]
5 passed, 1 warning in 0.86s
```

O aviso foi `StarletteDeprecationWarning`, referente ao uso de httpx pelo cliente de testes. Os testes existentes usam SQLite isolado e incluem:

- Fluxo de projeto, atribuição de tarefa, conclusão e calendário.
- Autorização e restrições para remoção de membros.
- Cadastro, login, duplicidade de e-mail, validações e saída.
- Rejeição de alteração com origem externa.
- Permissões de projeto e atualização de tarefas, incluindo status em andamento.

## 4. Limites

- Não foi executado lint nesta revisão.
- Não foi refeito o fluxo completo no navegador nem capturadas telas.
- Não foi reproduzida a instalação sem Docker descrita na atividade nº 10.
- Não foi validado acesso do avaliador, implantação externa ou uso pela organização parceira.
