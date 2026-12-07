import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A07-F10',
    title: 'Locale-aware sorting and labels',
    description: 'Labels sort with the locale collator.',
    expectedBehavior: 'Sorted labels respect accents.',
    controls: [
      { name: 'locale', label: 'Locale', type: 'text', default: 'sv' },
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
        ['z', 'a', 'ä']
          .sort(new Intl.Collator(String(v.locale)).compare)
          .join(' '),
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
