# Passo a passo: botões "Ajudou" e "Não ajudou"

Cada resposta pode ser avaliada. As que não ajudaram mostram quais perguntas a base precisa melhorar.

O caminho do clique é: **botão → `api.js` → rota → repositório → banco**. Foi construído de trás para frente.

## 1. Tabela no banco (`server/db/schema.sql`)

A tabela `feedback` guarda a pergunta, a fonte usada e o voto. O `answer_id` é `UNIQUE`: o próprio banco garante um voto por resposta.

## 2. Repositório (`server/modules/feedback/repository.js`)

É o único lugar com SQL. A parte principal é:

```sql
ON CONFLICT (answer_id) DO UPDATE SET helpful = EXCLUDED.helpful
```

Se já existe voto para a resposta, ele é trocado. Sem isso, clicar em "Ajudou" e depois em "Não ajudou" contaria duas vezes.

## 3. Rotas (`server/modules/feedback/routes.js`)

- `POST /api/feedback` salva o voto. O Zod recusa dados errados antes de chegar ao banco. Responde 204, que significa "deu certo e não há nada para devolver".
- `GET /api/feedback` mostra o total e as perguntas que não ajudaram. Exige `ADMIN_TOKEN`, porque contém perguntas de outras pessoas.

## 4. Ligação no servidor (`server/app.js`)

Uma linha registra as rotas em `/api/feedback`. Ela fica antes da rota que responde 404.

## 5. Tela (`web/src/Feedback.jsx`)

- `vote` começa como `null`, porque "ainda não votou" é diferente de "não ajudou" (`false`).
- O botão só fica marcado depois que o servidor confirma.
- `aria-pressed` informa a leitores de tela qual opção está marcada.
- A tela avisa que a pergunta será salva.

## 6. Testes (`tests/api.test.js`)

O teste principal vota, muda de ideia e confere que o total continua 1.

## Ver o resultado

Com o servidor ligado e o `ADMIN_TOKEN` definido no `.env`, rode no PowerShell:

```powershell
$token = Read-Host "Token de administrador"
Invoke-RestMethod http://localhost:3001/api/feedback -Headers @{ Authorization = "Bearer $token" } | ConvertTo-Json -Depth 4
```

## Agora é a sua vez

1. Crie um campo opcional "O que faltou?" que aparece depois de "Não ajudou". Você vai passar pelos mesmos seis pontos.
2. Apague o `ON CONFLICT ... DO UPDATE` e rode `npm test`. Qual teste falha, e por quê?
