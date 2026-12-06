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
    featureId: 'TEXTA-A07-F10',
    title: 'Reduced motion',
    description:
      'Respects `prefers-reduced-motion` automatically and provides a manual `motion="auto|reduce|full"` override without losing status clarity.',
    expectedBehavior:
      'Reduced motion disables transitions and spinner rotation while keeping labels, counters, and focus states clear.',
    controls: [
      choice('motion', 'Preference', 'reduce', ['auto', 'reduce', 'full']),
    ],
    render(target, { motion }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Instant state updates', [
        ['label', 'Motion-aware field'],
        ['motion', String(motion)],
        ['floating-label', true],
        ['auto-grow', true],
      ]) as HTMLElement & { isMotionReduced?: boolean };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `motion="${String(motion)}" -> isMotionReduced=${String(Boolean(el.isMotionReduced))}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Instant state updates', [
      ['label', 'Motion-aware field'],
      ['motion', 'reduce'],
      ['floating-label', true],
    ]),
);
