import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownDirectionOf } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'Direction comes from the locale; arrow keys flip in right-to-left.',
    expectedBehavior:
      'Direction and the meaning of ArrowRight follow the locale.',
    controls: [
      { name: 'locale', label: 'Locale', type: 'text', default: 'ar' },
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
      out.textContent = String(countdownDirectionOf(String(v.locale)));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
