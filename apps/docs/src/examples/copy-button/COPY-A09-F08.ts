import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides clear, accessible states for empty, loading, partial and invalid data with customisable guidance and no thrown errors.',
    expectedBehavior:
      'Switch between ready, empty, loading, partial and invalid states: each state renders its accessible guidance and ARIA attributes.',
    controls: [
      choice('dataState', 'Data state', 'empty', [
        'ready',
        'empty',
        'loading',
        'partial',
        'invalid',
      ]),
      textControl('emptyContent', 'Empty content', 'Add text first to enable copying'),
    ],
    render(target, state) {
      const mode = String(state.dataState);
      const attrs: [string, string | true][] = [
        ['empty-content', String(state.emptyContent)],
        ['invalid-content', 'Fix the invalid value before copying'],
      ];
      if (mode === 'ready') attrs.push(['value', 'Ready to copy']);
      else if (mode === 'empty') {
        attrs.push(['value', ''], ['disable-when-empty', true]);
      } else if (mode === 'loading') {
        attrs.push(['value', 'Loading...'], ['loading', true]);
      } else if (mode === 'partial') {
        attrs.push(['value', 'Partial chunk'], ['partial', true]);
      } else if (mode === 'invalid') {
        attrs.push(['value', 'bad-value'], ['invalid', true]);
      }
      copyButton(target, 'Copy data', attrs);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy data', [
      ['value', ''],
      ['disable-when-empty', true],
      ['empty-content', 'Add text first to enable copying'],
    ]),
);
