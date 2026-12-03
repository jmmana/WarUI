import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F06',
    title: 'State attributes for styling',
    description:
      'The chip reflects selected, disabled, readonly, invalid and empty in data-state (space-separated) and as :state() custom states, so styles react without scripts. The same states are exposed semantically through aria-pressed and aria-disabled.',
    expectedBehavior:
      'Toggling a state updates data-state at once and the matching style applies.',
    controls: [
      check('selected', 'Selected', true),
      check('disabled', 'Disabled'),
      check('readonly', 'Read-only'),
      check('invalid', 'Invalid'),
    ],
    render(target, { selected, disabled, readonly, invalid }) {
      const doc = target.ownerDocument;
      const element = chip(doc, '', [
        ['label', 'State'],
        ['variant', 'filter'],
      ]);
      for (const [name, on] of Object.entries({
        selected,
        disabled,
        readonly,
        invalid,
      })) {
        if (on) element.setAttribute(name, '');
      }
      element.classList.add('state-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.state-demo[data-state~="selected"]::part(base) { font-weight: 700; }';
      const output = doc.createElement('output');
      output.textContent = 'data-state: ';
      void customElements.whenDefined('war-chip').then(() =>
        requestAnimationFrame(() => {
          output.textContent = `data-state: ${element.getAttribute('data-state') ?? '(none)'}`;
        }),
      );
      target.append(style, row(doc, element, output));
    },
  },
  (frame) =>
    chipSource(frame, '', [['label', 'State'], ['selected', true]]) +
    '\n\n/* war-chip[data-state~="selected"]::part(base) { font-weight: 700; } */',
);
