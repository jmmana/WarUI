import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F08',
    title: 'Cancelable before-copy hook',
    description:
      'Lets the host asynchronously inspect, transform, or cancel a copy operation before anything is written to the clipboard.',
    expectedBehavior:
      'Choose an action (transform, async sign, or cancel) and click Copy to see how beforeCopy intercepts the payload.',
    controls: [
      choice('behavior', 'Hook behavior', 'transform', [
        'transform',
        'async-sign',
        'cancel',
      ]),
    ],
    render(target, state) {
      const behavior = String(state.behavior);
      const el = copyButton(target, 'Copy with beforeCopy', [
        ['value', 'https://app.example.com/invite'],
        ['preview-length', '60'],
      ]);
      el.beforeCopy = async ({ value }: { value: string }) => {
        if (behavior === 'cancel') return false;
        if (behavior === 'async-sign') {
          await new Promise((resolve) => setTimeout(resolve, 250));
          return `${value}?sig=demo-2026`;
        }
        return `${value}?utm_source=copy`;
      };
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy with beforeCopy',
      [['value', 'https://app.example.com/invite']],
      '// el.beforeCopy = async ({ value }) => `${value}?sig=demo-2026`;',
    ),
);
