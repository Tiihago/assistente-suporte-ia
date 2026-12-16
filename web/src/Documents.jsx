import { useEffect, useState } from 'react';
import { api } from './api.js';

export function Documents() {
  const [documents, setDocuments] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [sending, setSending] = useState(false);
  const refresh = () => api.documents().then((r) => setDocuments(r.documents));

  useEffect(() => { refresh().catch(() => {}); }, []);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { file, token } = Object.fromEntries(new FormData(form));
    setSending(true);
    setFeedback(null);
    try {
      const { document, created } = await api.upload(file, token);
      setFeedback({ text: created ? `"${document.title}" incluído.` : `"${document.title}" já estava na base.` });
      form.elements.file.value = '';
      await refresh();
    } catch (error) {
      setFeedback({ error: true, text: error.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <details className="documents">
      <summary>Documentos na base ({documents.length})</summary>
      <ul>{documents.map((d) => <li key={d.id}>{d.title} <span className="page">{d.chunks} {d.chunks === 1 ? 'trecho' : 'trechos'}</span></li>)}</ul>
      <form onSubmit={submit}>
        <label>Arquivo PDF, MD ou TXT, até 5 MB<input type="file" name="file" accept=".pdf,.md,.txt" required /></label>
        <label>Token de administrador<input type="password" name="token" required autoComplete="off" /></label>
        <button type="submit" disabled={sending}>{sending ? 'Enviando…' : 'Incluir documento'}</button>
        {feedback && <p className={feedback.error ? 'field-error' : ''} role="status">{feedback.text}</p>}
      </form>
    </details>
  );
}
