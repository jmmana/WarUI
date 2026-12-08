import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F04',
    title: 'Resize handle and direction',
    description:
      'Provides a pointer, touch, and keyboard-accessible resize handle with configurable direction and size limits.',
    expectedBehavior:
      'Dragging the corner handle or pressing arrow keys on it resizes the box within the min/max limits.',
    controls: [
      choice('resize', 'Resize direction', 'vertical', [
        'vertical',
        'horizontal',
        'both',
        'none',
      ]),
    ],
    render(target, { resize }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Notes'],
        ['resize', String(resize)],
        ['min-height', '80px'],
        ['max-height', '260px'],
        ['placeholder', 'Drag the resize handle or use arrow keys on it'],
      ]);
      const status = readout(doc, 'Size: default');
      el.addEventListener('war-text-area-resize', (event) => {
        const detail = (event as CustomEvent).detail;
        status.textContent = `Size: ${detail.width}px × ${detail.height}px`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Notes'],
      ['resize', 'vertical'],
      ['min-height', '80px'],
      ['max-height', '260px'],
    ]),
);
