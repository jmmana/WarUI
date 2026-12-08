import type { WarBackToTop } from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'Observes container size with a shared ResizeObserver, ignores hidden 0x0 containers and adapts label detail below min-size without flicker.',
    expectedBehavior:
      'Adjust container width; when narrower than min-size the button switches cleanly to compact mode.',
    controls: [
      {
        name: 'width',
        label: 'Container width (px)',
        type: 'number',
        default: 220,
        min: 60,
        max: 400,
      },
      {
        name: 'minSize',
        label: 'min-size (px)',
        type: 'number',
        default: 160,
        min: 80,
        max: 300,
      },
    ],
    render(target, { width, minSize }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.cssText = `inline-size:${Number(width)}px;padding:0.5rem;border:1px solid currentColor;`;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['show-label', ''],
        ['label', 'Back to top'],
        ['resize-mode', 'adapt'],
        ['min-size', String(minSize)],
      ]) as WarBackToTop;
      const info = doc.createElement('p');
      info.setAttribute('role', 'status');
      info.textContent = `Container ${Number(width)}px (min-size ${Number(minSize)}px)`;
      box.append(el);
      target.append(box, info);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['show-label', ''],
      ['resize-mode', 'adapt'],
      ['min-size', '160'],
    ]),
);
