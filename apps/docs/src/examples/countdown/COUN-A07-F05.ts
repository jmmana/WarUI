import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownIsolateBidi } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F05',
    title: 'Bidirectional text',
    description: 'Labels are isolated so their direction never leaks.',
    expectedBehavior: 'The isolated label keeps its marks.',
    controls: [{ name: 'text', label: 'Label', type: 'text', default: 'Sale' }],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(
        JSON.stringify(countdownIsolateBidi(String(v.text))),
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
