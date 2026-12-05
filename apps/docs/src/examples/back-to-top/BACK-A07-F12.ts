import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F12', title: 'Vertical and complex scripts',
  description: 'Support vertical writing modes and script-aware line heights without clipping labels.',
  expectedBehavior: 'Switch writing mode and line height to inspect the Japanese label and icon.',
  controls: [choice('mode', 'Writing mode', 'vertical-rl', ['horizontal-tb', 'vertical-rl', 'vertical-lr']), choice('height', 'Line height', '1.5', ['1.5', '2'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', 'ja-JP');
    setLocaleValue(button, 'writingMode', String(values.mode));
    setLocaleValue(button, 'lineHeight', Number(values.height));
    setLocaleValue(button, 'label', 'ページの先頭に戻る');
    return `Writing mode: ${String(callLocaleMethod(button, 'writingMode'))}; script line height: ${String(callLocaleMethod(button, 'localizedLineHeight'))}.`;
  },
});
