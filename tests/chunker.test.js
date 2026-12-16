import { describe, expect, it } from 'vitest';
import { chunkPages } from '../server/modules/documents/chunker.js';

describe('chunkPages', () => {
  it('separa cada pergunta do FAQ e tira a fonte e as variações do texto mostrado', () => {
    const text = '# Base\n\nintrodução\n\n## Sem som?\nTambém perguntam: áudio mudo\n\n1. Veja o volume.\n\nFonte: https://exemplo.com/som\n\n## Sem rede?\n\nReinicie.';
    const chunks = chunkPages([{ text }]);
    expect(chunks).toHaveLength(2);
    expect(chunks[0]).toMatchObject({ position: 0, heading: 'Sem som?', content: '1. Veja o volume.', sourceUrl: 'https://exemplo.com/som' });
    expect(chunks[0].searchText).toContain('áudio mudo');
    expect(chunks[1]).toMatchObject({ position: 1, sourceUrl: null });
  });

  it('corta texto corrido longo sem perder palavras e guarda a página', () => {
    const words = Array.from({ length: 800 }, (_, i) => `palavra${i}`);
    const chunks = chunkPages([{ text: words.join(' '), page: 3 }]);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.content.length <= 1200 && c.page === 3)).toBe(true);
    expect(chunks.map((c) => c.content).join(' ').split(' ')).toEqual(words);
  });

  it('não gera trecho para texto vazio', () => {
    expect(chunkPages([{ text: '  \n ' }])).toEqual([]);
  });
});
