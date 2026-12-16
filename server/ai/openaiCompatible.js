import { setTimeout as sleep } from 'node:timers/promises';
import { AppError } from '../errors.js';
import { logger } from '../logger.js';
import { buildMessages, ticketTool, parseTicketDraft } from '../modules/assistant/prompt.js';

const BATCH_SIZE = 50;

// A tela mostra texto puro: tira o negrito e as crases que o modelo às vezes usa.
const toPlainText = (text) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`\n]+)`/g, '$1').trim();

// Funciona com qualquer serviço que siga o formato da API da OpenAI (Gemini, Ollama, OpenAI...).
export function createOpenAiCompatible({ baseUrl, apiKey, chatModel, embeddingModel, reasoningEffort, timeoutMs = 60_000, retryDelayMs = 1000 }) {
  async function post(path, body, attempt = 1) {
    const start = performance.now();
    let response;
    try {
      response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      logger.error('ai_unreachable', { path, reason: error.name });
      throw new AppError(503, 'AI_UNAVAILABLE', 'O serviço de IA não respondeu. Tente de novo em instantes.', { cause: error });
    }
    if (response.ok) {
      const data = await response.json();
      logger.info('ai_call', { path, ms: Math.round(performance.now() - start), attempt });
      return data;
    }

    logger.error('ai_error', { path, status: response.status, attempt });
    const temporary = response.status === 429 || response.status >= 500;
    if (temporary && attempt < 3) {
      await sleep(retryDelayMs * attempt);
      return post(path, body, attempt + 1);
    }
    if (response.status === 429) throw new AppError(503, 'AI_RATE_LIMITED', 'Limite de uso da IA atingido. Aguarde um pouco.');
    throw new AppError(502, 'AI_ERROR', 'O serviço de IA recusou o pedido. Confira a chave e o modelo no .env.');
  }

  return {
    mode: 'ia',
    embeddingModel,
    defaultMinSimilarity: 0.5,

    async embed(texts) {
      const vectors = [];
      for (let start = 0; start < texts.length; start += BATCH_SIZE) {
        const input = texts.slice(start, start + BATCH_SIZE);
        const { data } = await post('/embeddings', { model: embeddingModel, input });
        if (data?.length !== input.length) throw new AppError(502, 'AI_ERROR', 'A IA devolveu uma resposta incompleta.');
        // Nem todo serviço devolve "index"; sem ele, a ordem é a do pedido.
        const ordered = data.map((item, i) => ({ ...item, index: item.index ?? i })).sort((a, b) => a.index - b.index);
        vectors.push(...ordered.map((item) => item.embedding));
      }
      return vectors;
    },

    async answer({ question, passages }) {
      const body = { model: chatModel, messages: buildMessages(question, passages), tools: [ticketTool], tool_choice: 'auto' };
      if (reasoningEffort) body.reasoning_effort = reasoningEffort;
      const message = (await post('/chat/completions', body)).choices?.[0]?.message;
      const call = message?.tool_calls?.find((c) => c.function?.name === ticketTool.function.name);
      if (call) return { type: 'no_answer', draft: parseTicketDraft(call.function.arguments, question) };
      const text = toPlainText(message?.content ?? '');
      if (!text) throw new AppError(502, 'AI_ERROR', 'A IA devolveu uma resposta vazia.');
      return { type: 'answer', text };
    },
  };
}
