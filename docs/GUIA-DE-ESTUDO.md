# Guia de estudo

Este projeto foi criado com ajuda de IA. Só publique e coloque no currículo depois de entender cada parte. Se perguntarem como foi feito, conte a verdade: usar IA para programar é normal, não saber explicar o código é que pesa contra você.

## Ordem de leitura

| Dia | Arquivos | Teste para fazer |
| --- | --- | --- |
| 1 | `server/modules/documents/chunker.js` e `tests/chunker.test.js` | Mude `MAX_CHARS` para 300 e rode os testes |
| 2 | `server/ai/demo.js` e `scripts/evaluate.js` | Tire as `STOPWORDS` e compare a avaliação |
| 3 | `server/db/schema.sql` e `documents/repository.js` | Explique em voz alta a consulta da busca |
| 4 | `server/modules/assistant` | Mude uma regra das instruções e veja o efeito com a IA real |
| 5 | `server/ai/openaiCompatible.js` e `tests/ai.test.js` | Quebre o tratamento do erro 429 e veja qual teste falha |
| 6 | `web/src` | Acrescente uma sugestão na tela inicial |

## Perguntas de entrevista

**O que é RAG e por que usar?**
É buscar trechos relevantes e entregá-los ao modelo junto com a pergunta. Permite responder sobre documentos que o modelo não conhece e mostrar a fonte.

**O que é um embedding?**
Uma lista de números que representa o sentido de um texto. Textos com sentido parecido ficam próximos, mesmo com palavras diferentes.

**Por que dividir o documento em trechos?**
Trecho grande demais mistura assuntos e piora a busca. Pequeno demais perde o contexto.

**Como você evita que a IA invente?**
Com três barreiras: similaridade mínima, instrução para usar só os trechos e uma saída clara quando não há resposta. Isso reduz o erro, mas não garante acerto.

**O que é tool calling?**
O modelo devolve o nome de uma função e os argumentos, em vez de texto. Quem decide executar é o seu código. Aqui, os argumentos são validados e viram só um rascunho.

**Como você sabe que funciona?**
São testes automatizados para o código e uma avaliação com 31 perguntas para a busca. Diga os números que você mediu.

**O que é prompt injection?**
É um texto que tenta dar ordens ao modelo, por exemplo, escondido em um PDF. A defesa principal é não deixar o modelo executar ações importantes sozinho.

**O que você faria diferente em produção?**
Login, HTTPS, PostgreSQL gerenciado, acompanhamento de custo e avaliação com perguntas reais.

## Perguntas para você responder sozinho

1. Por que a busca só compara trechos do mesmo modelo de embeddings?
2. O que aconteceria se dois envios iguais chegassem juntos?
3. Por que não repetir o pedido quando a chave é inválida?
4. Qual erro da avaliação mais chamou sua atenção? Por que ele acontece?
