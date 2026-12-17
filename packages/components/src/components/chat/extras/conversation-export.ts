import { type ChatMessage, messageText } from '../chat-core.js';

/** Splits text into sentences for chunked read-aloud so long answers can be stopped quickly. */
export function speechChunks(text: string, max = 200): string[] {
  const plain = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const sentences = plain.match(/[^.!?\n]+[.!?]*\s*/g) ?? [];
  const out: string[] = [];
  let buffer = '';
  for (const s of sentences) {
    if ((buffer + s).length > max && buffer) {
      out.push(buffer.trim());
      buffer = '';
    }
    buffer += s;
  }
  if (buffer.trim()) out.push(buffer.trim());
  return out;
}


/** Wraps the selected text as a markdown blockquote ready for the composer. */
export function quoteText(selection: string): string {
  const lines = selection.trim().split(/\r?\n/);
  return `${lines.map((l) => `> ${l}`).join('\n')}\n\n`;
}


export type ChatExportFormat = 'markdown' | 'json' | 'text' | 'html';


const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);


/** Serializes a conversation. Reasoning and tool parts are excluded unless `includeReasoning` is set. */
export function exportConversation(
  messages: ChatMessage[],
  format: ChatExportFormat = 'markdown',
  options: { includeReasoning?: boolean; names?: Record<string, string> } = {},
): string {
  const names = { user: 'You', assistant: 'Assistant', system: 'System', ...options.names };
  const body = (m: ChatMessage): string =>
    m.parts
      .map((p) =>
        p.type === 'text'
          ? p.text
          : p.type === 'reasoning' && options.includeReasoning
            ? `(reasoning) ${p.text}`
            : p.type === 'source'
              ? `[${p.title ?? p.url}](${p.url})`
              : '',
      )
      .filter(Boolean)
      .join('\n\n');
  if (format === 'json')
    return JSON.stringify(
      messages.map((m) => ({
        id: m.id,
        role: m.role,
        createdAt: m.createdAt,
        text: messageText(m),
      })),
      null,
      2,
    );
  if (format === 'html')
    return `<article>${messages
      .map(
        (m) =>
          `<section data-role="${m.role}"><h3>${escapeHtml(names[m.role])}</h3><p>${escapeHtml(body(m)).replace(/\n/g, '<br>')}</p></section>`,
      )
      .join('')}</article>`;
  if (format === 'text')
    return messages.map((m) => `${names[m.role]}: ${body(m)}`).join('\n\n');
  return messages.map((m) => `**${names[m.role]}**\n\n${body(m)}`).join('\n\n---\n\n');
}
