import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownMountIn } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'Mounting returns a disposer that leaves no container residue.',
    expectedBehavior: 'Mount and dispose leave nothing behind.',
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
          const x = document.createElement('i');
          const off = countdownMountIn(host, x);
          const a = host.childElementCount;
          off();
          return a + ' -> ' + host.childElementCount;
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
