import {
  action,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F08',
    title: 'Container-scoped overlay boundary clamping (mode="overlay")',
    description:
      'Constrains `mode="overlay"` strictly inside its parent container (`auto-position-parent="true"` by default) so sibling panels remain completely unobstructed and interactive.',
    expectedBehavior:
      'Only Card A shows the scrim and spinner while Card B remains clear, clickable, and accessible.',
    controls: [check('overlayActive', 'Card A Overlay Active', true)],
    render(target, { overlayActive }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'grid';
      row.style.gridTemplateColumns = 'repeat(auto-fit, minmax(12rem, 1fr))';
      row.style.gap = 'var(--war-space-md)';

      const cardA = panel(
        doc,
        paragraph(doc, 'Analytics Chart (Card A)'),
        paragraph(doc, 'Scoped overlay dims only this container.'),
      );
      const spinner = liveSpinner(doc, [
        ['mode', 'overlay'],
        ['show-card', true],
        ['label', 'Refreshing analytics'],
        ...(overlayActive ? [] : ([['spinning', 'false']] as const)),
      ]);
      cardA.append(spinner);

      let clicks = 0;
      const counter = paragraph(doc, 'Card B clicks: 0');
      const cardB = panel(
        doc,
        paragraph(doc, 'Recent Activity (Card B)'),
        action(doc, 'Interact with Card B', () => {
          clicks += 1;
          counter.textContent = `Card B clicks: ${clicks}`;
        }),
        counter,
      );

      row.append(cardA, cardB);
      target.append(row);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['mode', 'overlay'],
      ['show-card', true],
      ['label', 'Refreshing analytics'],
    ]),
);
