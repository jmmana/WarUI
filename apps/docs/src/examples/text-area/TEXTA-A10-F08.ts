import {
  listenTextArea,
  textAreaEventNames,
  TEXT_AREA_SLOTS,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

const EVENT_TYPES: Record<string, string> = {
  'war-change':
    'CustomEvent<{ value: string; previousValue: string; programmatic: boolean; source: WarTextAreaEventSource }>',
  'war-text-area-input':
    'CustomEvent<{ value: string; previousValue: string; programmatic: boolean; source: WarTextAreaEventSource }>',
  'war-text-area-validate':
    'CustomEvent<{ valid: boolean; errors: string[]; warnings: string[]; dirty: boolean; touched: boolean; pristine: boolean; validating: boolean }>',
  'war-text-area-send':
    'CustomEvent<{ value: string; attachments: WarTextAreaAttachment[]; trigger: string }>',
};

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F08',
    title: 'Typed API and events',
    description:
      'Ships complete TypeScript declarations for properties, methods, slots (`TEXT_AREA_SLOTS`), parts, tokens, and a strongly typed `WarTextAreaEventMap` with `listenTextArea()`.',
    expectedBehavior:
      'Selecting an event shows its `CustomEvent<T>` detail signature and subscribes via typed `listenTextArea()`.',
    controls: [
      choice('event', 'Event', 'war-change', [
        'war-change',
        'war-text-area-input',
        'war-text-area-validate',
        'war-text-area-send',
      ]),
    ],
    render(target, { event }) {
      const doc = target.ownerDocument;
      const evtName = String(event) as keyof typeof EVENT_TYPES;
      const el = textArea(doc, '', [
        ['label', 'Typed API explorer'],
        ['value', 'Inspect typed events'],
        ['required', true],
      ]);

      const typeInfo = readout(
        doc,
        `Type: ${EVENT_TYPES[evtName] ?? 'CustomEvent<unknown>'} | events=${textAreaEventNames.length} slots=${TEXT_AREA_SLOTS.length}`,
      );
      const lastPayload = readout(doc, 'Waiting for event...');

      listenTextArea(el, evtName as 'war-change', (e) => {
        lastPayload.textContent = `Fired ${evtName}: ${JSON.stringify(e.detail)}`;
      });

      target.append(stack(doc, el, typeInfo, lastPayload));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Typed API explorer'],
      ['value', 'Inspect typed events'],
      ['required', true],
    ]),
);
