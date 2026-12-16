const MAX_CHARS = 1200;

// Markdown: cada título "## " vira um trecho. Outros textos: divide por parágrafos.
export function chunkPages(pages) {
  const chunks = pages.flatMap(({ text, page }) => {
    const clean = text.replace(/\r\n/g, '\n').trim();
    const sections = /^## /m.test(clean) ? splitSections(clean) : [{ heading: null, body: clean }];
    return sections.flatMap((section) => toChunks(section, page));
  });
  return chunks.map((chunk, position) => ({ ...chunk, position }));
}

function splitSections(markdown) {
  return markdown
    .split(/^## /m)
    .slice(1) // o que vem antes do primeiro "## " é só introdução
    .map((part) => {
      const [heading, ...rest] = part.split('\n');
      return { heading: heading.trim(), body: rest.join('\n').trim() };
    });
}

function toChunks({ heading, body }, page) {
  const sourceUrl = body.match(/^Fonte: (https?:\/\/\S+)$/m)?.[1] ?? null;
  const keywords = body.match(/^Também perguntam: (.+)$/m)?.[1] ?? '';
  const content = body.replace(/^(Fonte|Também perguntam): .+$/gm, '').trim();
  return splitLongText(content).map((piece) => ({
    heading,
    content: piece,
    page: page ?? null,
    sourceUrl,
    // Só para a busca: o título conta em dobro e as variações ajudam a achar o trecho.
    searchText: [heading, heading, keywords, piece].filter(Boolean).join('\n'),
  }));
}

function splitLongText(text) {
  const pieces = [];
  let current = '';
  for (const paragraph of text.split(/\n{2,}/).flatMap(hardSplit)) {
    if (current && current.length + paragraph.length + 2 > MAX_CHARS) {
      pieces.push(current);
      current = '';
    }
    current = current ? `${current}\n\n${paragraph}` : paragraph;
  }
  if (current.trim()) pieces.push(current);
  return pieces;
}

// Parágrafo maior que o limite (comum em PDF): corta no último espaço.
function hardSplit(paragraph) {
  const parts = [];
  let rest = paragraph.trim();
  while (rest.length > MAX_CHARS) {
    const space = rest.lastIndexOf(' ', MAX_CHARS);
    const cut = space > 0 ? space : MAX_CHARS;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return rest ? [...parts, rest] : parts;
}
