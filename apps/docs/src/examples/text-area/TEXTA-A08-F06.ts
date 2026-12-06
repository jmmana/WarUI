import {
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F06',
    title: 'State attributes for styling',
    description:
      'Reflects live states (`hovered`, `selected`, `focused`, `disabled`, `loading`, `empty`) via `data-state` and `:state(...)` without extra scripts.',
    expectedBehavior:
      'Toggling disabled, loading, or editing text updates the reflected `data-state` tokens immediately.',
    controls: [
      check('disabled', 'Disabled', false),
      check('loading', 'Loading (saving)', false),
    ],
    render(target, { disabled, loading }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Reflected states'],
        ['placeholder', 'Type or select text to update states'],
        ...(disabled ? [['disabled', true] as const] : []),
        ...(loading ? [['save-state', 'saving'] as const] : []),
      ]);
      const status = readout(doc);
      const refresh = () => {
        status.textContent = `data-state="${el.getAttribute('data-state') ?? ''}"`;
      };
      el.addEventListener('war-text-area-input', refresh);
      el.addEventListener('war-text-area-focus', refresh);
      el.addEventListener('war-text-area-blur', refresh);
      el.addEventListener('war-text-area-select', refresh);
      queueMicrotask(refresh);
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Reflected states'],
      ['placeholder', 'Type or select text'],
    ]),
);
