# Arquitetura e decisões

A técnica se chama RAG (geração aumentada por recuperação): primeiro busca trechos nos documentos, depois pede ao modelo para responder só com eles.

## Caminho de um documento

1. `extractText.js` lê o arquivo e separa as páginas do PDF.
2. `chunker.js` divide em trechos. No FAQ, cada pergunta é um trecho.
3. A IA transforma cada trecho em um vetor (embedding), uma lista de números que representa o sentido.
4. `repository.js` salva documento e trechos em uma única transação.

## Caminho de uma pergunta

1. A pergunta vira um vetor, com o mesmo modelo dos trechos.
2. O PostgreSQL devolve os 4 trechos mais parecidos (`<=>`, distância de cosseno).
3. Trechos abaixo de `MIN_SIMILARITY` são descartados. Se não sobrar nenhum, o modelo nem é chamado.
4. O modelo responde citando `[1]`, `[2]` ou chama a função `sugerir_chamado`.
5. A tela mostra a resposta com as fontes, ou o rascunho do chamado para a pessoa confirmar.

## Pastas

| Pasta | Responsabilidade |
| --- | --- |
| `server/ai` | Conversa com o modelo. `demo.js` funciona sem IA |
| `server/modules/documents` | Entrada e busca de documentos |
| `server/modules/assistant` | Regras da resposta e instruções ao modelo |
| `server/modules/tickets` | Chamados |
| `server/modules/feedback` | Avaliações das respostas |
| `server/db` | Conexão e tabelas |
| `web` | Tela em React |
| `knowledge` | Perguntas e respostas |

## Decisões

| Decisão | Motivo | O que se perde |
| --- | --- | --- |
| PostgreSQL com pgvector, e não um banco só de vetores | Um banco só para documentos, vetores e chamados | Desempenho em bases com milhões de trechos |
| Sem índice vetorial | Com poucos trechos, comparar todos é rápido e exato | Será preciso criar um índice se a base crescer muito |
| PGlite como padrão | Roda sem instalar banco | Aceita um processo por vez. Para publicar, use PostgreSQL |
| Chamada direta à API, sem LangChain | Dá para ler e explicar cada passo | Você escreve mais código |
| Formato da API da OpenAI | Serve para Gemini, Ollama e outros | Recursos exclusivos de cada serviço |
| A IA só prepara o chamado | Ação com efeito fica com a pessoa | Um clique a mais |

## Erros previstos

| Situação | Resposta da API |
| --- | --- |
| Pergunta vazia ou longa demais | 400 `INVALID_INPUT` |
| IA fora do ar | 503 `AI_UNAVAILABLE` |
| Limite de uso da IA | Tenta 3 vezes e devolve 503 `AI_RATE_LIMITED` |
| Chave ou modelo errado | 502 `AI_ERROR`, sem repetir |
| PDF quebrado ou sem texto | 422 |
| Mesmo arquivo ou chamado enviado duas vezes | 200, sem duplicar |

## Segurança

- A chave da IA fica só no servidor e não aparece nos logs. As perguntas também não são registradas em log. Elas só vão para o banco quando a pessoa avalia a resposta ou abre um chamado.
- Enviar documentos, listar chamados e ver avaliações exige `ADMIN_TOKEN`. Sem ele configurado, essas rotas ficam fechadas.
- Um documento pode conter instruções maliciosas para o modelo. Por isso, as instruções do sistema mandam tratar os trechos como dados e o modelo não executa nenhuma ação. Isso reduz o risco, mas não o elimina.
- Há limite de perguntas e de chamados por minuto.

**Antes de publicar na internet:** use HTTPS, crie login de usuários, configure o `trust proxy` do Express se houver proxy na frente e defina por quanto tempo guardar os chamados, que têm dados de contato (LGPD).
