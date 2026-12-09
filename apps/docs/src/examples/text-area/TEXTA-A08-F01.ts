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
    featureId: 'TEXTA-A08-F01',
    title: 'Design tokens',
    description:
      'Styles every visual detail from named `--war-text-area-*` tokens for colour, spacing, radius, border, typography, and elevation.',
    expectedBehavior:
      'Changing token presets restyles the WarTextArea live without extra CSS specificity.',
    controls: [
      choice('radius', 'Corner radius', '0.5rem', ['0.25rem', '0.5rem', '1rem']),
      choice('borderWidth', 'Border width', '1px', ['1px', '2px', '3px']),
    ],
    render(target, { radius, borderWidth }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Token-driven styling', [
        ['label', 'Design tokens'],
      ]) as HTMLElement & { tokens?: Record<string, string> };
      el.tokens = {
        '--war-text-area-radius': String(radius),
        '--war-text-area-border-width': String(borderWidth),
      };
      const status = readout(
        doc,
        `Active tokens: --war-text-area-radius=${String(radius)}, --war-text-area-border-width=${String(borderWidth)}`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Token-driven styling', [['label', 'Design tokens']]),
);
