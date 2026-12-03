import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F12',
    title: 'Hover reveal behaviour',
    description:
      'Shows the button only while its parent is hovered or has focus; it stays keyboard reachable and is always visible on touch.',
    expectedBehavior:
      'Move the pointer over the row or Tab into it: the button appears. Elsewhere it is hidden.',
    controls: [toggle('reveal', 'Reveal on hover', true)],
    render(target, state) {
      const row = stage(
        target,
        'div',
        'Invoice 2026-0042 ',
        'display:flex;align-items:center;gap:0.5rem;padding:0.75rem;max-width:20rem;border:1px solid currentColor',
      );
      row.tabIndex = 0;
      const attributes: [string, string | true][] = [
        ['value', 'INV-2026-0042'],
        ['icon-only', true],
        ['label', 'Copy invoice number'],
        ['variant', 'ghost'],
      ];
      if (state.reveal) attributes.push(['reveal-on-hover', true]);
      plainButton(row, '', attributes);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'INV-2026-0042'],
      ['icon-only', true],
      ['label', 'Copy invoice number'],
      ['reveal-on-hover', true],
    ]),
);
