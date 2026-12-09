import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownDirtyTracker } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F06',
    title: 'Forms and state integration',
    description: 'Dirty state is tracked and external updates re-baseline it.',
    expectedBehavior: 'Dirty flips with edits and clears on external update.',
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
          const d = countdownDirtyTracker(1);
          d.update(2);
          const a = d.dirty;
          d.external(3);
          return 'dirty ' + a + ' -> ' + d.dirty;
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
