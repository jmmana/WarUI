import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F02',
    title: 'Translatable strings',
    description:
      'Every built-in text comes from the catalog (English and Spanish included) and the messages property replaces any key.',
    expectedBehavior:
      'Switching the language changes Close, Cancel and Retry; a custom map wins.',
    controls: [choice('lang', 'Language', 'es', ['en', 'es'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['timeout', '1500'],
        ['close-button', 'top-end'],
        ['locale', String(v.lang)],
      ]);
      demo.backdrop.messages = { backdropRetry: 'Try once more' };
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['locale', 'es'],
    ]),
);
