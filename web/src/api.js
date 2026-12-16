async function call(path, options) {
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error('Sem conexão com o servidor. Confira se ele está ligado.');
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message ?? 'Erro inesperado. Tente de novo.');
  return body;
}

const postJson = (path, data) =>
  call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

export const api = {
  health: () => call('/health'),
  ask: (question) => postJson('/ask', { question }),
  createTicket: (ticket) => postJson('/tickets', ticket),
  sendFeedback: (feedback) => postJson('/feedback', feedback),
  documents: () => call('/documents'),
  upload(file, token) {
    const body = new FormData();
    body.append('file', file);
    return call('/documents', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
  },
};
