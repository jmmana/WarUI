import {
  apply,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

const SAMPLES: Record<string, string[]> = {
  en: ['Settings', 'Notifications', 'Billing', 'Security'],
  de: [
    'Einstellungen',
    'Benachrichtigungen',
    'Rechnungsstellung',
    'Donaudampfschifffahrtsgesellschaft',
  ],
  ja: ['設定', '通知', '請求', 'セキュリティ'],
};

export default stackExample(
  {
    featureId: 'STAC-A07-F12',
    title: 'Locale-independent layout geometry',
    description:
      'gap, responsive-gap and wrap never read the locale; long translated labels wrap inside the container.',
    expectedBehavior:
      'Gap and wrapping geometry stay the same across en, de and ja samples.',
    controls: [
      choice('sample', 'Locale sample', 'de', ['en', 'de', 'ja']),
      check('wrap', 'Wrap', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const labels = SAMPLES[String(values.sample ?? 'de')] ?? SAMPLES.en!;
      const element = stack(doc, [['axis', 'row'], ['gap', 'md']], 4, labels);
      apply(element, values, ['wrap']);
      target.append(box(doc, 'inline-size:18rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['gap', 'md'],
      ['wrap', true],
    ]),
);
