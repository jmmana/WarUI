import {
  check,
  choice,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const PLACEMENTS = [
  'center',
  'top',
  'bottom',
  'start',
  'end',
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
];

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F12',
    title: 'Anchored and portal placement',
    description:
      'Attaches the spinner to an `anchor` element anywhere on the page, tracks it during scroll and resize across `placement` options, optionally renders inside a `portal` on `document.body`, and hides if the anchor disappears.',
    expectedBehavior:
      'The spinner attaches to the selected card and follows it when the list scrolls.',
    controls: [
      choice('anchorTarget', 'Anchor', 'card-a', ['card-a', 'card-b']),
      choice('placement', 'Placement', 'top-end', PLACEMENTS),
      check('portal', 'Portal', true),
    ],
    render(target, { anchorTarget, placement, portal }) {
      const doc = target.ownerDocument;
      const scroller = doc.createElement('div');
      scroller.style.maxBlockSize = '12rem';
      scroller.style.overflow = 'auto';
      scroller.style.padding = 'var(--war-space-lg)';
      scroller.style.display = 'flex';
      scroller.style.flexDirection = 'column';
      scroller.style.gap = 'var(--war-space-lg)';
      scroller.style.border =
        'var(--war-border-width) solid var(--war-color-border-subtle)';
      scroller.style.borderRadius = 'var(--war-radius-md)';

      const cardA = panel(
        doc,
        paragraph(doc, 'Card A — Invoices'),
        paragraph(doc, 'Scroll this box to see the anchored spinner track.'),
      );
      cardA.id = 'spin-a03-f12-card-a';
      const cardB = panel(
        doc,
        paragraph(doc, 'Card B — Shipments'),
        paragraph(doc, 'Switch the Anchor control to move the spinner here.'),
      );
      cardB.id = 'spin-a03-f12-card-b';
      scroller.append(cardA, cardB);

      const spinner = liveSpinner(doc, [
        ['size', 'sm'],
        ['placement', String(placement)],
        ['label', 'Syncing section'],
        ...(portal === true ? ([['portal', true]] as const) : []),
      ]);
      spinner.anchor = anchorTarget === 'card-b' ? cardB : cardA;
      target.append(scroller, spinner);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['anchor', '#orders-card'],
      ['placement', 'top-end'],
      ['portal', true],
      ['size', 'sm'],
    ]),
);
