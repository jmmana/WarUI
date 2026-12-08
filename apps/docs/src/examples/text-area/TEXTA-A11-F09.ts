import type { WarTextArea } from '@warlockcode/warui';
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
    featureId: 'TEXTA-A11-F09',
    title: 'Resize and container responsiveness',
    description:
      'Uses a shared `ResizeObserver` to detect container changes, deduplicates unchanged sizes, skips hidden containers, and adapts detail below `minSize`.',
    expectedBehavior:
      'Changing container width switches between `compact`, `medium`, and `full` layout tiers while keeping reading order intact.',
    controls: [
      choice('width', 'Container width', '520px', [
        '220px',
        '360px',
        '520px',
        '0px (hidden)',
      ]),
      choice('height', 'Container height', 'auto', ['auto', '180px']),
    ],
    render(target, { width, height }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      const wStr = String(width);
      const isHidden = wStr.startsWith('0px');
      box.style.inlineSize = isHidden ? '0px' : wStr;
      box.style.overflow = 'hidden';
      if (height !== 'auto') box.style.blockSize = String(height);

      const el = textArea(doc, '', [
        ['label', 'Responsive panel'],
        ['resize-mode', 'auto'],
        ['min-size', '280px'],
        ['show-count', true],
        ['show-words', true],
        ['show-lines', true],
        ['value', 'Adapts detail to available container space.'],
      ]) as WarTextArea;

      box.append(el);
      const info = readout(
        doc,
        `container=${wStr} | resizeMode=${el.resizeMode} | minSize=280px`,
      );
      el.addEventListener('war-text-area-container-resize', (e) => {
        const d = (e as CustomEvent).detail as { width: number; height: number; tier: string };
        info.textContent = `width=${d.width}px height=${d.height}px | tier=${d.tier}`;
      });

      target.append(stack(doc, box, info));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Responsive panel'],
      ['resize-mode', 'auto'],
      ['min-size', '280px'],
      ['show-count', true],
    ]),
);
