import { useState } from 'react';
import { api } from './api.js';

const CATEGORIES = { rede: 'Rede', impressora: 'Impressora', computador: 'Computador', email: 'E-mail', acesso: 'Senha e acesso', seguranca: 'Segurança', outro: 'Outro' };
const PRIORITIES = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };

const options = (labels) => Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>);

// A IA só preenche o rascunho. Quem abre o chamado é a pessoa.
export function TicketForm({ question, draft }) {
  const [form, setForm] = useState({ ...draft, contact: '' });
  const [requestId] = useState(() => crypto.randomUUID());
  const [state, setState] = useState({ status: 'editing' });
  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(event) {
    event.preventDefault();
    setState({ status: 'sending' });
    try {
      const { ticket } = await api.createTicket({ requestId, question, ...form });
      setState({ status: 'done', id: ticket.id });
    } catch (error) {
      setState({ status: 'editing', error: error.message });
    }
  }

  if (state.status === 'done') return <p className="ticket-done" role="status">Chamado nº {state.id} aberto. Contato informado: {form.contact}.</p>;

  return (
    <form className="ticket" onSubmit={submit}>
      <h3>Abrir chamado</h3>
      <label className="wide">Problema<textarea rows="2" required minLength={3} maxLength={500} {...field('summary')} /></label>
      <label>Categoria<select {...field('category')}>{options(CATEGORIES)}</select></label>
      <label>Prioridade<select {...field('priority')}>{options(PRIORITIES)}</select></label>
      <label className="wide">Seu e-mail ou ramal<input required minLength={3} maxLength={200} {...field('contact')} /></label>
      {state.error && <p className="field-error" role="alert">{state.error}</p>}
      <button type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Abrindo…' : 'Abrir chamado'}</button>
    </form>
  );
}
