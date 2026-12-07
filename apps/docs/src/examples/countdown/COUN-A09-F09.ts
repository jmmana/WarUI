import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownDetailForWidth } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'Detail adapts to the container width and hidden containers do no work.',
    expectedBehavior: 'Narrow widths show fewer units.',
    controls: [
      { name: 'width', label: 'Width (px)', type: 'text', default: '240' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(countdownDetailForWidth(Number(v.width)));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
