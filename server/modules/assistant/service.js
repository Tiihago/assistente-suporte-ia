import { defaultDraft } from './prompt.js';

const MAX_PASSAGES = 4;

export function createAssistantService({ ai, documents, minSimilarity = ai.defaultMinSimilarity }) {
  return {
    async ask(question) {
      const [embedding] = await ai.embed([question]);
      const found = await documents.search(embedding, MAX_PASSAGES);
      const passages = found.filter((p) => p.similarity >= minSimilarity);

      // Sem trecho parecido, nem chama o modelo: evita invenção e custo.
      if (passages.length === 0) return noAnswer(defaultDraft(question));

      const result = await ai.answer({ question, passages });
      if (result.type === 'no_answer') return noAnswer(result.draft);

      return { answered: true, answer: result.text, sources: citedSources(result.text, passages), ticketDraft: null };
    },
  };
}

const noAnswer = (ticketDraft) => ({
  answered: false,
  answer: 'Não encontrei essa resposta nos documentos. Posso abrir um chamado para uma pessoa da equipe ajudar.',
  sources: [],
  ticketDraft,
});

function citedSources(text, passages) {
  const cited = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  const sources = passages.map((p, i) => ({
    number: i + 1,
    title: p.heading ?? p.title,
    document: p.title,
    page: p.page,
    url: p.source_url,
    excerpt: p.content.slice(0, 300),
    similarity: Number(p.similarity.toFixed(3)),
  }));
  const used = sources.filter((s) => cited.has(s.number));
  return used.length > 0 ? used : sources;
}
