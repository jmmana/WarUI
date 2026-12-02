import {
  check,
  chipGroup,
  chipsOf,
  choice,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = ['Design', 'Engineering', 'Research', 'Marketing'];

export default groupExample(
  {
    featureId: 'CHIP-A03-F07',
    title: 'Selection modes in a group',
    description:
      'selection-mode is none, single or multiple. The group owns the value (the chip values, comma separated), a limit with max-selected, and a required flag that keeps one chip selected. war-selection-change reports the new value.',
    expectedBehavior:
      'Single keeps one chip selected, multiple allows up to two, none ignores clicks; reset clears the selection.',
    controls: [
      choice('selectionMode', 'Selection mode', 'multiple', [
        'none',
        'single',
        'multiple',
        'unknown',
      ]),
      check('required', 'Required'),
      check('disabled', 'Disabled'),
    ],
    render(target, { selectionMode, required, disabled }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Interests'],
        ['selection-mode', String(selectionMode)],
        ['max-selected', '2'],
      ]);
      if (required) group.setAttribute('required', '');
      if (disabled) group.setAttribute('disabled', '');
      group.append(...chipsOf(doc, labels));
      const output = doc.createElement('p');
      output.setAttribute('aria-live', 'polite');
      output.textContent = 'Selected: none';
      group.addEventListener('war-selection-change', (event) => {
        const { value } = (event as CustomEvent<{ value: string[] }>).detail;
        output.textContent = `Selected: ${value.join(', ') || 'none'}`;
      });
      const reset = doc.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Reset';
      reset.addEventListener('click', () => {
        (group as unknown as { reset(): void }).reset();
        output.textContent = 'Selected: none';
      });
      target.append(group, output, reset);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels, [
      ['label', 'Interests'],
      ['selection-mode', 'multiple'],
      ['max-selected', '2'],
    ]),
);
