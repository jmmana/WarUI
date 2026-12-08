import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownResolveTheme } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'Auto follows the system preference; an explicit mode always wins.',
    expectedBehavior:
      'The resolved theme is shown and matches the selected mode.',
    controls: [{ name: 'mode', label: 'Mode', type: 'text', default: 'auto' }],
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
        countdownResolveTheme(String(v.mode), false) +
          ' (system light) / ' +
          countdownResolveTheme(String(v.mode), true) +
          ' (system dark)',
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
