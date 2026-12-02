import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F04',
    title: 'Copy with a function',
    description:
      'The getValue property supplies the text, sync or async, at click time. Errors and slow calls are reported; double clicks run once.',
    expectedBehavior:
      'The button is busy for about a second, then copies a fresh timestamp. A timeout of 3000 ms reports timeout for slower calls.',
    controls: [],
    render(target) {
      const element = copyButton(target, 'Copy timestamp', [
        ['timeout', '3000'],
      ]);
      element.getValue = () =>
        new Promise<string>((resolve) =>
          setTimeout(() => resolve(new Date().toISOString()), 1000),
        );
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy timestamp',
      [['timeout', '3000']],
      'el.getValue = async () => (await fetchToken()).value;',
    ),
);
