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
    featureId: 'TEXTA-A08-F05',
    title: 'Exposed parts',
    description:
      'Exposes named CSS parts (`textarea`, `line`, `counter`, `toolbar`, `resize-handle`, `messages`) for external styling without touching internals.',
    expectedBehavior:
      'Selecting a part applies custom styling via `::part(...)` while preserving component behavior and focus rings.',
    controls: [
      choice('partName', 'Part', 'textarea', [
        'textarea',
        'line',
        'counter',
        'container',
      ]),
    ],
    render(target, { partName }) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      style.textContent = `
        war-text-area.part-demo::part(${String(partName)}) {
          outline: 2px dashed var(--war-color-primary);
          outline-offset: 1px;
        }
      `;
      const el = textArea(doc, 'Line 1\nLine 2', [
        ['label', 'Part styling'],
        ['line-numbers', true],
        ['show-count', true],
        ['max-length', '100'],
      ]);
      el.classList.add('part-demo');
      const status = readout(
        doc,
        `Highlighting ::part(${String(partName)})`,
      );
      target.append(style, stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Line 1\\nLine 2', [
      ['label', 'Part styling'],
      ['line-numbers', true],
      ['show-count', true],
    ]),
);
