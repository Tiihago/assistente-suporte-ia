import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { Documents } from './Documents.jsx';
import { Feedback } from './Feedback.jsx';
import { Sources } from './Sources.jsx';
import { TicketForm } from './TicketForm.jsx';

const SUGGESTIONS = [
  'A impressora está offline',
  'Wi-Fi conectado, mas sem internet',
  'Esqueci a senha do Windows',
  'Recebi um link suspeito por SMS',
];

export function App() {
  const [mode, setMode] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const end = useRef(null);

  useEffect(() => { api.health().then((h) => setMode(h.mode)).catch(() => setMode('offline')); }, []);
  useEffect(() => { if (messages.length) end.current?.scrollIntoView({ block: 'end' }); }, [messages, loading]);

  async function ask(text) {
    const clean = text.trim();
    if (clean.length < 3 || loading) return;
    setQuestion('');
    setLoading(true);
    const add = (message) => setMessages((list) => [...list, { id: crypto.randomUUID(), ...message }]);
    add({ from: 'user', text: clean });
    try {
      add({ from: 'assistant', question: clean, ...(await api.ask(clean)) });
    } catch (error) {
      add({ from: 'error', text: error.message });
      setQuestion(clean); // devolve a pergunta para a pessoa não precisar digitar de novo
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="layout">
      <header>
        <h1>Assistente de suporte</h1>
        <p>Responde com base nos documentos cadastrados e mostra de onde tirou a resposta.</p>
        {mode === 'demo' && <p className="notice">Modo demonstração: a busca compara palavras, sem IA. Configure uma chave no arquivo .env para ativar.</p>}
        {mode === 'offline' && <p className="notice error" role="alert">O servidor não respondeu. Confira se ele está ligado.</p>}
      </header>

      <main aria-live="polite" aria-busy={loading}>
        {messages.length === 0 && (
          <section className="empty">
            <h2>Qual é o problema?</h2>
            <ul className="suggestions">
              {SUGGESTIONS.map((s) => <li key={s}><button type="button" onClick={() => ask(s)}>{s}</button></li>)}
            </ul>
          </section>
        )}
        {messages.map((m) => <Message key={m.id} message={m} />)}
        {loading && <p className="loading">Procurando nos documentos…</p>}
        <div ref={end} />
      </main>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <label htmlFor="question" className="visually-hidden">Sua pergunta</label>
        <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000} placeholder="Descreva o problema" autoComplete="off" />
        <button type="submit" disabled={loading || question.trim().length < 3}>Perguntar</button>
      </form>
      <p className="hint">Não escreva senhas nem códigos aqui.</p>

      <Documents />
    </div>
  );
}

function Message({ message }) {
  if (message.from === 'user') return <p className="bubble user">{message.text}</p>;
  if (message.from === 'error') return <p className="bubble error" role="alert">{message.text}</p>;
  return (
    <article className="bubble assistant">
      <p className="answer">{message.answer}</p>
      {message.answered ? (
        <>
          <Sources sources={message.sources} />
          <Feedback answerId={message.id} question={message.question} sourceTitle={message.sources[0]?.title} />
        </>
      ) : (
        <TicketForm question={message.question} draft={message.ticketDraft} />
      )}
    </article>
  );
}
