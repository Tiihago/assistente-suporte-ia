// Logs em JSON, uma linha por evento. Não registra perguntas nem chaves.
const write = (level, event, data = {}) => {
  if (process.env.NODE_ENV === 'test') return;
  console[level === 'error' ? 'error' : 'log'](
    JSON.stringify({ time: new Date().toISOString(), level, event, ...data }),
  );
};

export const logger = {
  info: (event, data) => write('info', event, data),
  error: (event, data) => write('error', event, data),
};
