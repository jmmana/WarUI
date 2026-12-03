import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F12',
    title: 'Selection-based copy',
    description:
      'Copies the text currently selected inside the container referenced by for. An empty selection, or one outside the container, is reported.',
    expectedBehavior:
      'Select part of the paragraph and copy it. With nothing selected the status reports empty.',
    controls: [],
    render(target) {
      const article = target.ownerDocument.createElement('p');
      article.id = 'copy-a01-f12-article';
      article.textContent =
        'Select any words in this paragraph, then press the button.';
      target.append(article);
      copyButton(target, 'Copy selection', [
        ['copy-selection', true],
        ['for', '#copy-a01-f12-article'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy selection', [
      ['copy-selection', true],
      ['for', '#article'],
    ]),
);
