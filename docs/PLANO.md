# Plano de ação

Objetivo: publicar um projeto de IA que você consiga explicar em uma entrevista.

| Etapa | Situação | Pronta quando |
| --- | --- | --- |
| 1. Base: ler, dividir e guardar documentos | Feita | Um PDF enviado aparece na base |
| 2. Busca por similaridade | Feita | `npm run evaluate` mostra o resultado |
| 3. Resposta com fonte | Feita e testada com o Gemini | Funciona com um modelo real |
| 4. Rascunho de chamado | Feita e testada com o Gemini | Um modelo real preenche o rascunho |
| 5. Tela, testes e CI | Feita | Testes passam no GitHub Actions |
| 6. Entender o código | **Sua vez** | Você responde às perguntas do guia sem consultar |
| 7. Ligar a IA real e medir | Feita em 16/12/2026 | Tabela do README preenchida |
| 8. Sua contribuição | **Sua vez** | Pelo menos uma melhoria feita por você |
| 9. Publicar no GitHub e no LinkedIn | **Sua vez** | Link e vídeo no ar |

## Primeira semana

1. Rode o projeto e use a tela.
2. Estude um módulo por dia com o [guia de estudo](GUIA-DE-ESTUDO.md).
3. Acrescente 5 perguntas que você já respondeu no suporte, sem dados de clientes ou empregadores.

## Melhorias para você fazer, da mais simples à mais difícil

1. ~~Botões "Ajudou" e "Não ajudou"~~: feita. Veja o [passo a passo](MELHORIA-AVALIACAO.md).
2. Tela de administrador para ver e mudar a situação dos chamados.
3. Botão para excluir um documento da base.
4. Memória da conversa, para entender perguntas como "e se não resolver?".
5. Busca híbrida: juntar a busca por palavras com a busca por embeddings.
6. Login de usuários, aproveitando o que você fez na TaskFlow API.

## O que aprendemos ao ligar a IA real (16/12/2026)

1. A busca acertou 25 de 25, mas o modelo recusou "Minha impressora parou de imprimir do nada", que a base responde. A instrução mandava recusar quando os trechos "não respondessem à pergunta", e o modelo levou isso ao pé da letra. A regra agora aceita sintomas descritos de forma vaga.
2. O `gemini-3.8-flash` passou de 60 segundos em duas chamadas seguidas, mesmo com `AI_REASONING_EFFORT=low`. A causa não foi confirmada. Com o `gemini-3.1-flash-lite`, as três perguntas que chamaram o modelo levaram de 2,4 a 3,9 segundos.
3. "A impressora está soltando fumaça" virou um rascunho de chamado com prioridade alta, sem resposta inventada.

A mudança da regra e a troca do modelo foram testadas juntas, então não dá para separar o efeito de cada uma.
