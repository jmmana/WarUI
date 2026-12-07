import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F08',
    title: 'Locale switching at run time',
    description:
      'setLocale(locale, direction) changes language, direction and formatting while the layer stays open; state and focus are kept.',
    expectedBehavior: 'Press the buttons: the text switches and focus stays.',
    controls: [check('start', 'Start in Arabic', false)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['close-button', 'top-end'],
        ['locale', v.start ? 'ar' : 'en'],
      ]);
      for (const [text, locale, dir] of [
        ['English', 'en', 'ltr'],
        ['Espa\u00F1ol', 'es', 'ltr'],
        ['\u0627\u0644\u0639\u0631\u0628\u064A\u0629', 'ar', 'rtl'],
      ] as const) {
        const b = doc.createElement('button');
        b.textContent = text;
        b.style.cssText = 'position:relative;z-index:2000';
        b.addEventListener('click', () =>
          (
            demo.backdrop as unknown as {
              setLocale(l: string, d: string): void;
            }
          ).setLocale(locale, dir),
        );
        demo.stage.append(b);
      }
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['close-button', 'top-end'],
    ]),
);
