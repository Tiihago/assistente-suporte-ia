// Modo demonstração: NÃO usa IA. Compara palavras e devolve o trecho encontrado.
// Serve para rodar o projeto sem chave e para ter testes previsíveis.
const DIMENSIONS = 1024;
const STOPWORDS = new Set(
  `a ao aos as com como da das de do dos e ela ele em essa esse esta este eu foi ha isso ja la mais mas me meu
   minha muito na nao nas no nos o os ou para pela pelo por porque qual quando que quero se sem ser seu sua so ta
   tem tenho um uma vai voce fazer faco faz fazendo posso pode consigo esta estou estao aparece ficou fica deu dar
   ajuda preciso problema windows computador`.split(/\s+/),
);

const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/wi-?fi/g, 'wifi');

export function tokenize(text) {
  return (normalize(text).match(/[a-z0-9]+/g) ?? [])
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map((word) => word.slice(0, 5)); // aproxima "imprimir", "impressora"... pelo começo da palavra
}

function hash(word) {
  let h = 2166136261;
  for (const char of word) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return (h >>> 0) % DIMENSIONS;
}

export function embedText(text) {
  const vector = new Array(DIMENSIONS).fill(0);
  const counts = new Map();
  for (const token of tokenize(text)) counts.set(token, (counts.get(token) ?? 0) + 1);
  for (const [token, count] of counts) vector[hash(token)] += 1 + Math.log(count);
  const norm = Math.hypot(...vector);
  // pgvector não calcula cosseno de vetor nulo, então marca a última posição.
  if (norm === 0) vector[DIMENSIONS - 1] = 1;
  return norm === 0 ? vector : vector.map((value) => value / norm);
}

export function createDemoAi() {
  return {
    mode: 'demo',
    embeddingModel: 'demo-palavras-v1',
    defaultMinSimilarity: 0.2,
    embed: async (texts) => texts.map(embedText),
    answer: async ({ passages }) => ({ type: 'answer', text: `${passages[0].content} [1]` }),
  };
}
