import { createElement, act, StrictMode } from 'react';
import { createRequire } from 'node:module';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { WarChat } from './generated/WarChat.js';
import {
  useWarChatStream,
  type WarChatStreamHost,
} from './use-war-chat-stream.js';

const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
interface Root {
  render: (node: unknown) => void;
  unmount: () => void;
}
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => Root;
};

type Native = HTMLElement & { messages: unknown[] };

beforeAll(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | undefined;
let container: HTMLElement;
afterEach(() => {
  if (root) act(() => root?.unmount());
  root = undefined;
  container.remove();
});
function mount(node: unknown): void {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root?.render(node));
}

test('CHAT-A13-F02: messages become an element property and events map to handlers, in StrictMode', () => {
  const messages = [
    { id: 'a', role: 'assistant', status: 'complete', parts: [] },
  ];
  let sent = 0;
  mount(
    createElement(
      StrictMode,
      null,
      createElement(WarChat, { messages, onChatSend: () => sent++ } as never),
    ),
  );
  const element = container.querySelector('war-chat') as unknown as Native;
  expect(element.messages).toBe(messages);
  element.dispatchEvent(
    new CustomEvent('war-chat-send', { detail: { text: 'x' } }),
  );
  expect(sent).toBe(1);
});

test('CHAT-A13-F02: useWarChatStream streams through the element ref and reports generating', async () => {
  let api!: ReturnType<typeof useWarChatStream<WarChatStreamHost>>;
  function Harness() {
    api = useWarChatStream<WarChatStreamHost>();
    return createElement(WarChat, { ref: api.ref as never });
  }
  mount(createElement(StrictMode, null, createElement(Harness)));
  expect(api.generating).toBe(false);
  async function* words() {
    yield await Promise.resolve('a');
    yield await Promise.resolve('b');
  }
  let result: unknown;
  await act(async () => {
    result = await api.stream(words());
  });
  expect(result).toMatchObject({
    status: 'complete',
    parts: [{ type: 'text', text: 'ab' }],
  });
  expect(api.generating).toBe(false);
  act(() => api.stop());
  expect(container.querySelector('war-chat')).not.toBeNull();
});
