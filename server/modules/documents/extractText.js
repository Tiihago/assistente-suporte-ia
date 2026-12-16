import { extractText, getDocumentProxy } from 'unpdf';
import { AppError } from '../../errors.js';

// Devolve [{ text, page }]. A página só existe em PDF e aparece na citação.
export async function extractPages({ buffer, filename }) {
  const extension = filename.toLowerCase().split('.').pop();
  if (extension === 'md' || extension === 'txt') return [{ text: buffer.toString('utf8') }];
  if (extension !== 'pdf') throw new AppError(415, 'UNSUPPORTED_FILE', 'Envie um arquivo PDF, MD ou TXT.');
  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((pageText, i) => ({ text: pageText, page: i + 1 }));
  } catch (error) {
    throw new AppError(422, 'INVALID_PDF', 'Não consegui ler esse PDF. Ele pode estar corrompido ou com senha.', { cause: error });
  }
}
