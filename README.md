# Assistente de suporte técnico

Responde dúvidas de suporte com base em documentos, mostra de onde tirou a resposta e, quando não sabe, prepara um chamado para a pessoa confirmar.

![Tela do assistente com uma resposta, a fonte e o formulário de chamado](docs/tela.png)

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo. Confira com `node -v`.

```bash
npm install
npm run demo
```

Abra http://localhost:3000. Não precisa de Docker nem de chave: o banco é embutido e o projeto começa em **modo demonstração**, que compara palavras e não usa IA.

## Como ativar a IA

1. Copie o arquivo de configuração. No Windows: `copy .env.example .env`
2. No `.env`, escolha uma opção e tire o `#` das linhas dela:
   - **Gemini:** crie uma chave no Google AI Studio. Há modelos com uso gratuito limitado, mas confira as [regras e preços atuais](https://ai.google.dev/gemini-api/docs/pricing). No nível gratuito, o Google pode usar o conteúdo enviado para melhorar os produtos dele, então não mande dados de empresa.
   - **Ollama:** roda no seu computador, sem chave. Instale o [Ollama](https://ollama.com) e baixe os modelos: `ollama pull llama3.2` e `ollama pull embeddinggemma`.
3. Apague ou comente a linha `AI_PROVIDER=demo`.
4. Rode `npm run evaluate` e ajuste `MIN_SIMILARITY` (veja "Medir a qualidade").
5. Rode `npm start`.

Nomes de modelos mudam com frequência. Se der erro, confira o nome na página do serviço.

Ao trocar o modelo de embeddings, a base de perguntas é recarregada sozinha. Documentos enviados pela tela precisam ser enviados de novo.

## Incluir documentos

Defina `ADMIN_TOKEN` no `.env`, reinicie e use "Documentos na base", no fim da tela. Aceita PDF com texto, MD e TXT. PDF escaneado não funciona.

Para mudar as perguntas e respostas, edite [knowledge/faq-suporte-tecnico.md](knowledge/faq-suporte-tecnico.md), **pare o servidor** e rode `npm run seed`.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run demo` | Monta a tela e inicia tudo |
| `npm run dev` | Servidor que reinicia ao salvar |
| `npm run dev:web` | Tela com atualização automática, em http://localhost:5173 (deixe o `npm run dev` rodando) |
| `npm test` | Testes automatizados |
| `npm run evaluate` | Mede a qualidade da busca |

## Medir a qualidade

`npm run evaluate` faz 31 perguntas escritas de outro jeito: 25 sobre suporte e 6 fora do assunto.

| Modo | Trecho certo em primeiro | Fora do assunto recusadas |
| --- | --- | --- |
| Demonstração (palavras) | 20 de 25 | 6 de 6 |
| IA (`gemini-embedding-001`, mínimo 0,6) | 25 de 25 | 6 de 6 |

Medido em 16/12/2026. A avaliação testa só a busca, não o texto escrito pelo modelo. As perguntas e a base foram escritas juntas, então o resultado com usuários reais tende a ser diferente. Se muitas perguntas certas forem recusadas, diminua `MIN_SIMILARITY`. Se perguntas fora do assunto passarem, aumente.

## Tecnologias

Node.js, Express 5, PostgreSQL com pgvector (embutido com PGlite ou via Docker), React 19, Vite, Zod, Vitest e GitHub Actions.

Para usar o PostgreSQL com Docker: `docker compose up -d` e preencha `DATABASE_URL` no `.env`.

## Limites conhecidos

- Cada pergunta é independente: ele não lembra da anterior.
- Não há login de usuários. Antes de publicar na internet, leia a parte de segurança em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).
- A IA pode errar mesmo citando a fonte. Confira a página indicada.

## Documentação

- [Plano de ação](docs/PLANO.md)
- [Arquitetura e decisões](docs/ARQUITETURA.md)
- [Guia de estudo](docs/GUIA-DE-ESTUDO.md)
- [Publicação no LinkedIn](docs/LINKEDIN.md)
- [Como foi feita a avaliação das respostas](docs/MELHORIA-AVALIACAO.md)
- [Perguntas e respostas](knowledge/faq-suporte-tecnico.md)
