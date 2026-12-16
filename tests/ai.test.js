// Simula um serviço de IA na rede local para conferir o que enviamos e como tratamos a resposta.
import { createServer } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { embedText } from '../server/ai/demo.js';
import { createOpenAiCompatible } from '../server/ai/openaiCompatible.js';
import { loadConfig } from '../server/config.js';
import { setup } from './helpers.js';

let fake, ctx, chat, requests;

beforeAll(async () => {
  fake = createServer(async (req, res) => {
    const body = JSON.parse(Buffer.concat(await req.toArray()).toString());
    requests.push({ path: req.url, auth: req.headers.authorization, body });
    const [status, payload] = req.url.endsWith('/embeddings')
      ? [200, { data: body.input.map((text, index) => ({ index, embedding: embedText(text) })).reverse() }]
      : chat();
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(payload));
  });
  await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve));
  requests = [];
  const ai = createOpenAiCompatible({
    baseUrl: `http://127.0.0.1:${fake.address().port}/v1/`, apiKey: 'chave-secreta', chatModel: 'modelo-chat', embeddingModel: 'modelo-vetor', reasoningEffort: 'low', timeoutMs: 1000, retryDelayMs: 1,
  });
  ctx = await setup({ ai, minSimilarity: 0.1 });
  await ctx.documents.ingest({ buffer: Buffer.from('## Trocar toner\n\nAbra a tampa e puxe o toner.\n\n## Senha do roteador\n\nFica na etiqueta.'), filename: 'manual.md' });
});
afterAll(async () => { await ctx.db.close(); fake.close(); });
beforeEach(() => { requests = []; });

const ask = (question) => request(ctx.app).post('/api/ask').send({ question });
const reply = (message) => () => [200, { choices: [{ message }] }];

it('envia os trechos ao modelo e devolve só as fontes citadas', async () => {
  chat = reply({ content: 'Abra a tampa [1].' });
  const { body } = await ask('como trocar o toner').expect(200);
  expect(body).toMatchObject({ answered: true, answer: 'Abra a tampa [1].', sources: [{ number: 1, title: 'Trocar toner' }] });
  const sent = requests.find((r) => r.path === '/v1/chat/completions');
  expect(sent.auth).toBe('Bearer chave-secreta');
  expect(sent.body).toMatchObject({ model: 'modelo-chat', reasoning_effort: 'low' });
  expect(sent.body.messages[1].content).toContain('puxe o toner');
});

it('tira a formatação Markdown da resposta', async () => {
  chat = reply({ content: '1. Abra **Configurações > Som** e rode `ipconfig /renew` [1].' });
  const { body } = await ask('trocar toner').expect(200);
  expect(body.answer).toBe('1. Abra Configurações > Som e rode ipconfig /renew [1].');
});

it('transforma a chamada de função em rascunho de chamado', async () => {
  const args = JSON.stringify({ resumo: 'Toner vazando', categoria: 'impressora', prioridade: 'alta' });
  chat = reply({ content: null, tool_calls: [{ function: { name: 'sugerir_chamado', arguments: args } }] });
  const { body } = await ask('o toner está vazando').expect(200);
  expect(body).toMatchObject({ answered: false, ticketDraft: { summary: 'Toner vazando', category: 'impressora', priority: 'alta' } });
});

it('usa um rascunho padrão se o modelo devolver argumentos quebrados', async () => {
  chat = reply({ tool_calls: [{ function: { name: 'sugerir_chamado', arguments: '{quebrado' } }] });
  const { body } = await ask('o toner está vazando').expect(200);
  expect(body.ticketDraft).toEqual({ summary: 'o toner está vazando', category: 'outro', priority: 'media' });
});

it('não chama o modelo quando nenhum trecho é parecido', async () => {
  const { body } = await ask('receita de bolo').expect(200);
  expect(body.answered).toBe(false);
  expect(requests.map((r) => r.path)).toEqual(['/v1/embeddings']);
});

it('tenta de novo em erro temporário e avisa quando a IA não volta', async () => {
  let calls = 0;
  chat = () => (++calls < 3 ? [503, {}] : [200, { choices: [{ message: { content: 'Pronto [1]' } }] }]);
  await ask('trocar toner').expect(200);
  chat = () => [429, {}];
  expect((await ask('trocar toner').expect(503)).body.error.code).toBe('AI_RATE_LIMITED');
});

it('não repete o pedido com chave inválida e não expõe a chave', async () => {
  chat = () => [401, { error: 'chave-secreta inválida' }];
  const { body } = await ask('trocar toner').expect(502);
  expect(requests.filter((r) => r.path.endsWith('completions'))).toHaveLength(1);
  expect(JSON.stringify(body)).not.toContain('chave-secreta');
});

it('avisa quais variáveis faltam no .env', () => {
  expect(() => loadConfig({ AI_PROVIDER: 'openai-compatible' })).toThrow(/AI_API_KEY/);
  expect(loadConfig({ PORT: '4000', ADMIN_TOKEN: '' })).toMatchObject({ PORT: 4000, AI_PROVIDER: 'demo' });
});
