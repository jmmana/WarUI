import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownReconcile } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F03',
    title: 'Incremental updates and animation',
    description: 'Elements are reused between updates; pausing stops the work.',
    expectedBehavior: 'The element count stays constant.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Sale ends in' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['label', String(v.label)],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(
        (() => {
          const host = document.createElement('div');
          const c = new Map<string, HTMLElement>();
          const mk = (): HTMLElement => document.createElement('i');
          return (
            'created ' +
            countdownReconcile(host, ['a', 'b'], mk, c) +
            ' then ' +
            countdownReconcile(host, ['a', 'b', 'c'], mk, c)
          );
        })(),
      );
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
