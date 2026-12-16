import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seedKnowledge } from '../server/seed.js';
import { ADMIN_TOKEN, makePdf, setup } from './helpers.js';

let ctx;
const api = () => request(ctx.app);
const admin = { Authorization: `Bearer ${ADMIN_TOKEN}` };

beforeAll(async () => {
  ctx = await setup();
  await seedKnowledge(ctx.documents);
});
afterAll(() => ctx.db.close());

describe('perguntas', () => {
  it('responde citando a fonte', async () => {
    const { body } = await api().post('/api/ask').send({ question: 'minha impressora está offline' }).expect(200);
    expect(body.answered).toBe(true);
    expect(body.answer).toContain('Spooler de Impressão');
    expect(body.sources[0]).toMatchObject({ number: 1, title: expect.stringContaining('impressora'), url: expect.stringContaining('support.microsoft.com') });
  });

  it('admite que não sabe e sugere um chamado', async () => {
    const { body } = await api().post('/api/ask').send({ question: 'preciso pedir férias para o RH' }).expect(200);
    expect(body).toMatchObject({ answered: false, sources: [], ticketDraft: { category: 'outro', priority: 'media' } });
  });

  it.each([[{}], [{ question: ' a ' }], [{ question: 'x'.repeat(1001) }]])('recusa pergunta inválida', async (payload) => {
    const { body } = await api().post('/api/ask').send(payload).expect(400);
    expect(body.error.code).toBe('INVALID_INPUT');
  });

  it('limita a quantidade de perguntas por minuto', async () => {
    const limited = await setup({ askLimit: 1 });
    await request(limited.app).post('/api/ask').send({ question: 'wifi' }).expect(200);
    await request(limited.app).post('/api/ask').send({ question: 'wifi' }).expect(429);
    await limited.db.close();
  });
});

describe('documentos', () => {
  it('recebe um PDF, não duplica e cita a página na resposta', async () => {
    const pdf = makePdf(['Manual do projetor Lumix.', 'Para trocar a lampada do projetor, desligue e aguarde esfriar.']);
    const send = () => api().post('/api/documents').set(admin).attach('file', pdf, 'manual-projeção.pdf');
    const first = await send().expect(201);
    expect(first.body.document).toMatchObject({ title: 'manual-projeção.pdf', chunks: 2 });
    const second = await send().expect(200);
    expect(second.body.created).toBe(false);

    const { body } = await api().post('/api/ask').send({ question: 'trocar lampada do projetor' });
    expect(body.sources[0]).toMatchObject({ document: 'manual-projeção.pdf', page: 2 });
  });

  it('exige o token de administrador', async () => {
    await api().post('/api/documents').attach('file', Buffer.from('oi'), 'a.txt').expect(401);
    const closed = await setup({ adminToken: undefined });
    await request(closed.app).post('/api/documents').set(admin).attach('file', Buffer.from('oi'), 'a.txt').expect(403);
    await closed.db.close();
  });

  it.each([
    ['virus.exe', Buffer.from('x'), 415, 'UNSUPPORTED_FILE'],
    ['quebrado.pdf', Buffer.from('não é pdf'), 422, 'INVALID_PDF'],
    ['vazio.txt', Buffer.from('   '), 422, 'EMPTY_DOCUMENT'],
    ['grande.txt', Buffer.alloc(5 * 1024 * 1024 + 1, 'a'), 413, 'LIMIT_FILE_SIZE'],
  ])('recusa %s', async (name, buffer, status, code) => {
    const { body } = await api().post('/api/documents').set(admin).attach('file', buffer, name).expect(status);
    expect(body.error.code).toBe(code);
  });

  it('substitui a versão anterior quando o arquivo da base é editado', async () => {
    const title = 'Base editada';
    const ingest = (text) => ctx.documents.ingest({ buffer: Buffer.from(text), filename: 'b.md', title, replaceTitle: true });
    await ingest('## Ramal\n\nO ramal é 10.');
    await ingest('## Ramal\n\nO ramal é 20.');
    const same = (await ctx.documents.list()).filter((d) => d.title === title);
    expect(same).toHaveLength(1);
  });
});

describe('chamados', () => {
  const ticket = () => ({ requestId: randomUUID(), question: 'elevador quebrou', summary: 'Elevador parado', category: 'outro', priority: 'alta', contact: 'ana@exemplo.com' });

  it('cria uma vez só, mesmo com envio repetido', async () => {
    const payload = ticket();
    const first = await api().post('/api/tickets').send(payload).expect(201);
    const second = await api().post('/api/tickets').send(payload).expect(200);
    expect(second.body.ticket.id).toBe(first.body.ticket.id);
    const { body } = await api().get('/api/tickets').set(admin).expect(200);
    expect(body.tickets.filter((t) => t.request_id === payload.requestId)).toHaveLength(1);
  });

  it('valida os campos e protege a listagem', async () => {
    await api().post('/api/tickets').send({ ...ticket(), priority: 'urgentíssima' }).expect(400);
    await api().get('/api/tickets').expect(401);
  });
});

describe('avaliações', () => {
  const vote = (extra) => ({ answerId: randomUUID(), question: 'impressora offline', sourceTitle: 'A impressora aparece como offline', helpful: true, ...extra });
  const list = async () => (await api().get('/api/feedback').set(admin).expect(200)).body;

  it('salva o voto e troca em vez de somar quando a pessoa muda de ideia', async () => {
    const before = (await list()).summary;
    const first = vote();
    await api().post('/api/feedback').send(first).expect(204);
    expect((await list()).summary).toEqual({ total: before.total + 1, helpful: before.helpful + 1 });

    await api().post('/api/feedback').send({ ...first, helpful: false }).expect(204);
    const after = await list();
    expect(after.summary).toEqual({ total: before.total + 1, helpful: before.helpful });
    expect(after.notHelpful[0]).toMatchObject({ question: 'impressora offline', source_title: 'A impressora aparece como offline' });
  });

  it('valida os campos e protege o relatório', async () => {
    await api().post('/api/feedback').send(vote({ helpful: 'sim' })).expect(400);
    await api().post('/api/feedback').send(vote({ answerId: '123' })).expect(400);
    await api().get('/api/feedback').expect(401);
  });
});

it('responde 404 em JSON para rota desconhecida e 400 para JSON quebrado', async () => {
  expect((await api().get('/api/nada').expect(404)).body.error.code).toBe('NOT_FOUND');
  const broken = await api().post('/api/ask').set('Content-Type', 'application/json').send('{').expect(400);
  expect(broken.body.error.code).toBe('INVALID_JSON');
});
