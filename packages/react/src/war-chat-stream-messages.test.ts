/** #4261: a streamed message stays when the app also passes `messages`. */
import { createElement, act } from 'react';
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
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => {
    render: (node: unknown) => void;
    unmount: () => void;
  };
};

type Native = HTMLElement & { messages: { id: string }[] };

beforeAll(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => document.body.replaceChildren());

const first = [
  { id: 'a', role: 'user', status: 'complete', parts: [] },
] as never;

async function* words() {
  yield await Promise.resolve('a');
  yield await Promise.resolve('b');
}

test('useWarChatStream keeps the streamed message beside the messages prop', async () => {
  let api!: ReturnType<typeof useWarChatStream<WarChatStreamHost>>;
  function Harness({ messages }: { messages: never }) {
    api = useWarChatStream<WarChatStreamHost>();
    return createElement(WarChat, { ref: api.ref as never, messages });
  }
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  act(() => root.render(createElement(Harness, { messages: first })));
  // Its own `act`: React renders while the stream runs, as it does in an app.
  let pending!: Promise<unknown>;
  act(() => {
    pending = api.stream(words());
  });
  let result: unknown;
  await act(async () => {
    result = await pending;
  });
  const element = container.querySelector('war-chat') as unknown as Native;
  expect(result).toMatchObject({
    status: 'complete',
    parts: [{ type: 'text', text: 'ab' }],
  });
  expect(element.messages).toHaveLength(2);
  // A new array from the app still replaces what the element holds.
  const next = [...(first as unknown as object[])] as never;
  act(() => root.render(createElement(Harness, { messages: next })));
  expect(element.messages).toBe(next);
  act(() => root.unmount());
});
