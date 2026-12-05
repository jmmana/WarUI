import {
  attrs,
  card,
  check,
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F01',
    title: 'Semantic progressbar and status roles',
    description:
      'Exposes `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` when determinate, and `role="status"` when indeterminate so assistive technologies never announce false `0%` progress.',
    expectedBehavior:
      'Enabling determinate progress switches `role="auto"` to `role="progressbar"` with `aria-valuenow`; omitting it uses `role="status"` with no numeric value attributes.',
    controls: [
      choice('role', 'Role', 'auto', ['auto', 'progressbar', 'status', 'none']),
      check('determinate', 'Determinate', false),
      num('value', 'Value', 65, 0, 100),
      { name: 'label', label: 'Label', type: 'text', default: 'Loading profile' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['label-placement', 'end'],
        ...attrs(values, {
          role: 'role',
          determinate: 'determinate',
          value: 'value',
          label: 'label',
        }),
      ]);
      const readout = paragraph(doc, '');
      readout.style.fontFamily = 'monospace';
      readout.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        const parts = [
          `role="${el.getAttribute('role') ?? 'none'}"`,
          `aria-valuenow="${el.getAttribute('aria-valuenow') ?? 'none'}"`,
          `aria-label="${el.getAttribute('aria-label') ?? 'none'}"`,
        ];
        readout.textContent = parts.join(' | ');
      });
      target.append(card(doc, el, readout));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '65'],
      ['label', 'Loading profile'],
    ]),
);
