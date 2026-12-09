import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A07-F09',
    title: 'Currency and unit localisation',
    description: 'Currency and units are formatted by locale.',
    expectedBehavior: 'Placement and unit names follow the locale.',
    controls: [
      { name: 'locale', label: 'Locale', type: 'text', default: 'fr' },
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
      out.textContent = String(
        new Intl.NumberFormat(String(v.locale), {
          style: 'currency',
          currency: 'EUR',
        }).format(19.5),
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
