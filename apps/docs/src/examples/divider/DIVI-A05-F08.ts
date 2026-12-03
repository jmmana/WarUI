import {
  check,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'Details from the tooltip slot appear on hover and, with show-on-focus, on keyboard focus. They persist while hovered, are dismissed with Escape and are also part of the description.',
    expectedBehavior:
      'Focus or hover the label: the details appear; press Escape to dismiss them.',
    api: [
      {
        kind: 'slot',
        name: 'tooltip',
        description: 'Details shown with role="tooltip".',
      },
      {
        kind: 'attribute',
        name: 'show-on-focus',
        type: 'boolean',
        description: 'Show the details on focus. Defaults to true.',
      },
    ],
    controls: [check('showOnFocus', 'Show on focus', true)],
    render(target, { showOnFocus }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Details'],
        ['collapsible', true],
      ]) as HTMLElement & { showOnFocus: boolean };
      const tip = doc.createElement('span');
      tip.slot = 'tooltip';
      tip.textContent = 'Opens the section with the full details.';
      el.append(tip);
      el.showOnFocus = Boolean(showOnFocus);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Details'],
      ['collapsible', true],
    ]),
);
