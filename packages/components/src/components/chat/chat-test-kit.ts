import { deepQueryAll } from './chat-dom.js';

type ChatLike = HTMLElement & {
  beginMessage(init?: object): string;
  appendChunk(id: string, chunk: object): void;
  endMessage(id: string, o?: object): void;
  flush?(): void;
};

/**
 * Test utilities for apps that embed WarChat (CHAT-A13-F09). Every query descends into open
 * shadow roots, so it works when the chat is nested inside another custom element.
 */
export const warChatTestKit = {
  /** Escape hatch: all matches of `selector` under `root`, through shadow roots. */
  queryAll: <T extends Element = Element>(root: ParentNode, selector: string) =>
    deepQueryAll<T>(root, selector),
  chats: (root: ParentNode = document) =>
    deepQueryAll<HTMLElement>(root, 'war-chat'),
  messages: (root: ParentNode, role?: 'user' | 'assistant') =>
    deepQueryAll<HTMLElement & { message?: { role?: string } }>(
      root,
      'war-chat-message',
    ).filter((m) => !role || m.message?.role === role),
  message: (root: ParentNode, index: number) =>
    deepQueryAll<HTMLElement>(root, 'war-chat-message').at(index) ?? null,
  /** Rendered parts of a message element (`[part~="part"]` children, else its text blocks). */
  parts: (message: HTMLElement) =>
    deepQueryAll<HTMLElement>(
      message,
      '[data-part-type], [part~="text"], [part~="part"]',
    ),
  composer: (root: ParentNode) =>
    deepQueryAll<HTMLElement>(root, 'war-chat-composer')[0] ?? null,
  quickReplies: (root: ParentNode) =>
    deepQueryAll<HTMLElement>(root, 'war-chat-quick-replies')[0] ?? null,
  quickReplyOptions: (root: ParentNode) =>
    deepQueryAll<HTMLButtonElement>(root, 'war-chat-quick-replies').flatMap(
      (q) => [...(q.shadowRoot?.querySelectorAll('button') ?? [])],
    ),
  /**
   * Replays a recorded stream into a chat: `chunks` are the objects `appendChunk` accepts.
   * `delay` (ms) spaces them out; 0 applies them synchronously. Returns the message id.
   */
  async replay(
    chat: ChatLike,
    chunks: readonly object[],
    options: { delay?: number; init?: object; end?: object } = {},
  ): Promise<string> {
    const id = chat.beginMessage(options.init);
    for (const chunk of chunks) {
      if (options.delay) await new Promise((r) => setTimeout(r, options.delay));
      chat.appendChunk(id, chunk);
    }
    chat.endMessage(id, options.end);
    chat.flush?.();
    return id;
  },
};
