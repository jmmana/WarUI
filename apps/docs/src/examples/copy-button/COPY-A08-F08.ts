import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

const EVENT_SHAPES: Record<string, string> = {
  'war-copy-before':
    'CustomEvent<{ value: string; text: string; html?: string; format: WarCopyFormat; source: WarCopySource; language: string }>',
  'war-copy':
    'CustomEvent<{ text?: string; value?: string; format: WarCopyFormat; source: WarCopySource; language: string }>',
  'war-copy-success':
    'CustomEvent<{ text: string; value: string; method: "clipboard" | "legacy"; fallback: boolean; degraded: boolean; timestamp: number }>',
  'war-copy-error':
    'CustomEvent<{ reason: WarCopyFailureReason; error?: unknown; manual?: boolean }>',
  'war-copy-state-change':
    'CustomEvent<{ state: "idle" | "success" | "error" }>',
  'war-copy-empty-change': 'CustomEvent<{ empty: boolean }>',
  'war-copy-clear':
    'CustomEvent<{ cleared: boolean; reason?: "denied" | "changed" | "hidden" }>',
  'war-copy-interaction':
    'CustomEvent<{ action: WarCopyInteractionAction; trigger: "click" | "shortcut" | "api"; sequence: number }>',
  'war-copy-button-locale-change':
    'CustomEvent<{ locale: string; previous: string; direction: "ltr" | "rtl" }>',
};

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F08',
    title: 'Typed API and events',
    description:
      'Ships complete TypeScript declarations for every property, event detail, slot, part, and token, plus listenCopyButton() and WarCopyButtonEventMap.',
    expectedBehavior:
      'Selecting an event displays its strongly typed CustomEvent<T> detail signature.',
    controls: [
      choice('event', 'Event', 'war-copy-success', Object.keys(EVENT_SHAPES)),
    ],
    api: [
      {
        kind: 'type',
        name: 'WarCopyButtonEventMap, listenCopyButton(), copyButtonEventNames',
        description:
          'Typed event map and subscription helper covering all 9 copy-button CustomEvents.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      copyButton(target, 'Copy typed payload', [
        ['value', 'typed-copy-value'],
        ['language', 'typescript'],
      ]);
      const pre = doc.createElement('pre');
      const selected = String(state.event);
      pre.textContent = `${selected}: ${EVENT_SHAPES[selected] ?? 'CustomEvent<unknown>'}`;
      target.append(pre);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy typed payload', [
      ['value', 'typed-copy-value'],
      ['language', 'typescript'],
    ]),
);
