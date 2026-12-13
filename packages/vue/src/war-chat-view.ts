import {
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  render,
  toRaw,
  watch,
  shallowRef,
  type PropType,
  type Slots,
} from 'vue';
import type { WarChatItem } from '@warlockcode/warui';
import { WarChat } from './generated/WarChat.js';
import { WarChatComposer } from './generated/WarChatComposer.js';

type Renderer = (context: never) => Node;

/**
 * Vue 3 chat with `v-model:messages`, `v-model:draft`, typed emits and scoped slots (CHAT-A13-F04).
 *
 * Slots: `part-<kind>` (custom part, `{ part, message, index, streaming, data }`), `tool-<name>`
 * (`{ part, input, output, ... }`) and `block-<lang>` (`{ lang, code, streaming }`). The `composer`
 * slot replaces the default composer; the other slots of `WarChat` are forwarded.
 *
 * The array in `v-model:messages` may be mutated in place: messages keep their identity (raw objects),
 * only the last one is cloned when it changed deeply, so finished messages are not rendered again.
 */
export const WarChatView = defineComponent({
  name: 'WarChatView',
  inheritAttrs: false,
  props: {
    messages: { type: Array as PropType<WarChatItem[]>, default: undefined },
    draft: { type: String, default: undefined },
  },
  emits: {
    'update:messages': (messages: WarChatItem[]) => Array.isArray(messages),
    'update:draft': (draft: string) => typeof draft === 'string',
    send: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    stop: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const mirrored = shallowRef<WarChatItem[] | undefined>(undefined);
    const hosts = new Map<string, HTMLElement>();

    watch(
      () => props.messages,
      (list) => {
        if (!list) return void (mirrored.value = undefined);
        // Reading `length` and each item tracks pushes, splices and replacements.
        mirrored.value = list.map((m) => toRaw(m));
      },
      { immediate: true, deep: 1 },
    );
    watch(
      () => props.messages,
      (list) => {
        if (!list?.length) return;
        // In-place edits of the last (streaming) message: give it a new identity so only it re-renders.
        const copy = [...(mirrored.value ?? [])];
        copy[copy.length - 1] = structuredClone(toRaw(list[list.length - 1]!));
        mirrored.value = copy;
      },
      { deep: true, flush: 'post' },
    );

    const renderers = (prefix: string, source: Slots): Record<string, Renderer> => {
      const out: Record<string, Renderer> = {};
      for (const name of Object.keys(source)) {
        if (!name.startsWith(`${prefix}-`)) continue;
        out[name.slice(prefix.length + 1)] = (ctx: never) => {
          const c = ctx as {
            message?: { id: string };
            index?: number;
            part?: { data?: unknown; input?: unknown; output?: unknown };
            code?: string;
          };
          const key = `${name}:${c.message?.id ?? c.code ?? ''}:${c.index ?? 0}`;
          let host = hosts.get(key);
          if (!host) {
            host = document.createElement('div');
            hosts.set(key, host);
          }
          const vnode = h('div', null, source[name]!({ ...(c as object), data: c.part?.data, input: c.part?.input, output: c.part?.output }));
          if (instance) vnode.appContext = instance.appContext;
          render(vnode, host);
          return host;
        };
      }
      return out;
    };

    onBeforeUnmount(() => {
      for (const host of hosts.values()) render(null, host);
      hosts.clear();
    });

    const onMessages = (event: Event) => {
      const next = (event as CustomEvent<{ messages?: WarChatItem[] }>).detail?.messages;
      if (next) emit('update:messages', [...next]);
    };

    return () => {
      const part = renderers('part', slots);
      const tool = renderers('tool', slots);
      const block = renderers('block', slots);
      const forwarded: Record<string, () => unknown> = {};
      for (const name of Object.keys(slots))
        if (name !== 'composer' && !/^(part|tool|block)-/.test(name)) forwarded[name] = () => slots[name]!();
      return h(
        WarChat as never,
        {
          ...attrs,
          messages: mirrored.value,
          partRenderers: Object.keys(part).length ? part : undefined,
          toolRenderers: Object.keys(tool).length ? tool : undefined,
          blockRenderers: Object.keys(block).length ? block : undefined,
          'on:war-chat-messages-change': onMessages,
        },
        {
          ...forwarded,
          composer: () =>
            slots['composer']?.() ??
            h(WarChatComposer as never, {
              value: props.draft,
              onChatDraftChange: (event: CustomEvent<{ text: string }>) => emit('update:draft', event.detail.text),
              onChatSend: (event: CustomEvent<unknown>) => emit('send', event),
              onChatStop: (event: CustomEvent<unknown>) => emit('stop', event),
            }),
        },
      );
    };
  },
});
