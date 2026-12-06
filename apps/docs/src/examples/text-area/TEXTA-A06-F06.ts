import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F06',
    title: 'Review and feedback field',
    description:
      'Combines a star rating, selectable tags, and a text field with minimum-length hints into a single structured value.',
    expectedBehavior:
      'Selecting stars, toggling tags, and typing emits war-text-area-review-change with one combined review object.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'review'],
        ['label', 'Product review'],
        ['min-length', '20'],
        ['review-tags', 'Quality,Value,Easy to use,Support'],
      ]);
      const status = readout(doc, 'Rate, select tags, and write a short review.');
      el.addEventListener('war-text-area-review-change', (e) => {
        status.textContent = `Combined review: ${JSON.stringify((e as CustomEvent).detail)}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'review'],
      ['label', 'Product review'],
      ['min-length', '20'],
      ['review-tags', 'Quality,Value,Easy to use,Support'],
    ]),
);
