/**
 * Size budgets of every WarChat element, in KB gzip of a minified build that includes lit
 * (CHAT-A13-F07). One source of truth: the CI test measures against it and the docs table reads it.
 */
export const warChatBundleBudgets: Record<
  string,
  { gzipKb: number; mustNotContain: readonly string[] }
> = {
  'war-chat-typing-indicator': {
    gzipKb: 18,
    mustNotContain: ['noopener noreferrer nofollow', 'war-chat-markdown'],
  },
  'war-chat-steps': { gzipKb: 20, mustNotContain: ['war-chat-markdown'] },
  'war-chat-code-block': {
    gzipKb: 20,
    mustNotContain: ['war-chat-markdown', 'war-chat-composer'],
  },
  'war-chat-markdown': { gzipKb: 22, mustNotContain: ['war-chat-composer'] },
  'war-chat-composer': {
    gzipKb: 21,
    mustNotContain: ['noopener noreferrer nofollow'],
  },
  'war-chat': { gzipKb: 27, mustNotContain: [] },
};
