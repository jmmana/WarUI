import {
  attrs,
  card,
  check,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F04',
    title: 'Reduced-motion fallback indicator',
    description:
      'Detects `prefers-reduced-motion: reduce` dynamically via `matchMedia` and halts continuous rotation and chase animations while preserving full status semantics and visible labels.',
    expectedBehavior:
      'Enabling reduced motion stops continuous spinning immediately and keeps `role="status"` and the visible label active.',
    controls: [
      check('reduceMotion', 'Simulate prefers-reduced-motion', true),
      choice('type', 'Variant', 'ring', ['ring', 'dots', 'bars', 'orbit']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const reduced = Boolean(values.reduceMotion);
      const el = liveSpinner(doc, [
        ['label', 'Syncing'],
        ['label-placement', 'bottom'],
        ...(reduced ? ([['spinning', 'false']] as const) : []),
        ...attrs(values, { type: 'type' }),
      ]);
      if (reduced) el.setAttribute('data-reduced-motion', '');
      const note = paragraph(
        doc,
        reduced
          ? 'Reduced motion active: continuous rotation halted, status role preserved.'
          : 'Standard motion active.',
      );
      note.style.fontSize = 'var(--war-font-size-xs)';
      target.append(card(doc, el, note));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['respect-reduced-motion', 'true'],
      ['label', 'Syncing'],
      ['label-placement', 'bottom'],
    ]),
);
