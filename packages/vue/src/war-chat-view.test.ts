import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, reactive, ref } from 'vue';
import { afterEach, expect, test } from 'vitest';
import '@warlockcode/warui/components/chat/war-chat';
import '@warlockcode/warui/components/chat/war-chat-composer';
import { WarChatView } from './war-chat-view.js';

afterEach(() => document.body.replaceChildren());
type Chat = HTMLElement & { messages: { id: string }[]; toolRenderers?: Record<string, (c: unknown) => HTMLElement>; partRenderers?: Record<string, unknown> };
const msg = (id: string, text = id) => ({ id, role: 'assistant', status: 'complete', parts: [{ type: 'text', text }] });

test('CHAT-A13-F04: v-model:messages follows the chat and in-place pushes reach the element', async () => {
  const messages = reactive<unknown[]>([msg('a')]);
  const Host = defineComponent({
    setup: () => () =>
      h(WarChatView as never, {
        messages,
        'onUpdate:messages': (next: unknown[]) => messages.splice(0, messages.length, ...next),
      }),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  await nextTick();
  const chat = document.querySelector('war-chat') as Chat;
  expect(chat.messages.map((m) => m.id)).toEqual(['a']);
  messages.push(msg('b'));
  await nextTick();
  await nextTick();
  expect(chat.messages.map((m) => m.id)).toEqual(['a', 'b']);
  chat.dispatchEvent(new CustomEvent('war-chat-messages-change', { detail: { messages: [msg('a'), msg('b'), msg('c')] } }));
  expect(messages).toHaveLength(3);
  wrapper.unmount();
});

test('CHAT-A13-F04: v-model:draft binds the composer', async () => {
  const draft = ref('hi');
  const Host = defineComponent({
    setup: () => () =>
      h(WarChatView as never, { messages: [], draft: draft.value, 'onUpdate:draft': (v: string) => (draft.value = v) }),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  await nextTick();
  const composer = document.querySelector('war-chat-composer') as HTMLElement & { value: string };
  expect(composer.value).toBe('hi');
  composer.dispatchEvent(new CustomEvent('war-chat-draft-change', { detail: { text: 'typed' } }));
  expect(draft.value).toBe('typed');
  wrapper.unmount();
});

test('CHAT-A13-F04: scoped slots become tool and part renderers', async () => {
  const Host = defineComponent({
    setup: () => () =>
      h(WarChatView as never, { messages: [msg('a')] }, {
        'tool-get_weather': ({ input, output }: { input: { city: string }; output: { temp: number } }) =>
          h('span', { class: 'wx' }, `${input.city}:${output.temp}`),
        'part-badge': ({ data }: { data: { text: string } }) => h('b', data.text),
      }),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  await nextTick();
  const chat = document.querySelector('war-chat') as Chat;
  expect(Object.keys(chat.toolRenderers ?? {})).toEqual(['get_weather']);
  expect(Object.keys(chat.partRenderers ?? {})).toEqual(['badge']);
  const ctx = { message: { id: 'a' }, index: 0, part: { type: 'tool', name: 'get_weather', input: { city: 'Lima' }, output: { temp: 20 } }, streaming: false };
  const node = chat.toolRenderers!['get_weather']!(ctx);
  expect(node.textContent).toBe('Lima:20');
  const again = chat.toolRenderers!['get_weather']!({ ...ctx, part: { ...ctx.part, output: { temp: 21 } } });
  expect(again).toBe(node);
  expect(node.textContent).toBe('Lima:21');
  wrapper.unmount();
});
