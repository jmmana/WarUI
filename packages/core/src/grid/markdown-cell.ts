/** Sanitising Markdown renderer for cell viewers: bold, italic, code and safe links only; everything else is escaped. */
export function renderGridMarkdown(
  md: string,
  allowedSchemes: readonly string[] = ['http', 'https', 'mailto'],
): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  return esc(md)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, url: string) => {
      const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1]?.toLowerCase();
      return scheme && !allowedSchemes.includes(scheme)
        ? text
        : `<a href="${url}" rel="noopener noreferrer">${text}</a>`;
    });
}
