import { useState } from 'react';
import { api } from './api.js';

export function Feedback({ answerId, question, sourceTitle }) {
  const [vote, setVote] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  async function send(helpful) {
    if (helpful === vote) return;
    setSending(true);
    setError(null);
    try {
      await api.sendFeedback({ answerId, question, sourceTitle, helpful });
      setVote(helpful); // só marca depois que o servidor confirmou
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  const button = (helpful, label) => (
    <button type="button" aria-pressed={vote === helpful} disabled={sending} onClick={() => send(helpful)}>{label}</button>
  );

  return (
    <div className="feedback">
      <span>A resposta ajudou?</span>
      {button(true, 'Ajudou')}
      {button(false, 'Não ajudou')}
      <span role="status" className="page">{vote === null ? 'Ao avaliar, sua pergunta é salva para melhorar a base.' : 'Avaliação salva. Obrigado!'}</span>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
