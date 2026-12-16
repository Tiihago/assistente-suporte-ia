import { createDemoAi } from './demo.js';
import { createOpenAiCompatible } from './openaiCompatible.js';

export function createAi(config) {
  if (config.AI_PROVIDER === 'demo') return createDemoAi();
  return createOpenAiCompatible({
    baseUrl: config.AI_BASE_URL,
    apiKey: config.AI_API_KEY,
    chatModel: config.AI_CHAT_MODEL,
    embeddingModel: config.AI_EMBEDDING_MODEL,
    reasoningEffort: config.AI_REASONING_EFFORT,
  });
}
