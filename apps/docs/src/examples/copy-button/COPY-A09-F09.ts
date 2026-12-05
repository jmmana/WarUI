import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'Responds to container size via a shared ResizeObserver, adapting detail below min-size and doing zero work when hidden.',
    expectedBehavior:
      'Adjust container width or resize mode: when narrower than min-size (140px), secondary hints hide without flicker.',
    controls: [
      { name: 'width', label: 'Container width (px)', type: 'number', default: 220, min: 60, max: 400 },
      choice('resizeMode', 'Resize mode', 'auto', ['auto', 'compact', 'full', 'none']),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.cssText = `width:${Number(state.width) || 220}px;padding:0.5rem;border:1px dashed var(--war-color-border, currentColor);`;
      target.append(box);
      copyButton(box, 'Copy link', [
        ['value', 'https://ui.warlockcode.com'],
        ['hint', 'Cmd+C'],
        ['min-size', '140'],
        ['resize-mode', String(state.resizeMode)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy link', [
      ['value', 'https://ui.warlockcode.com'],
      ['hint', 'Cmd+C'],
      ['min-size', '140'],
      ['resize-mode', 'auto'],
    ]),
);
