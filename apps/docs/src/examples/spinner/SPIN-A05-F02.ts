import {
  attrs,
  card,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F02',
    title: 'Human-readable aria-valuetext descriptions',
    description:
      'Formats contextual `aria-valuetext` descriptions via `value-text-template` and safely clamps out-of-range values before computing spoken progress.',
    expectedBehavior:
      'Updating `value` or the template updates `aria-valuetext` immediately with human-readable progress text.',
    controls: [
      num('value', 'Value', 30, 0, 100),
      {
        name: 'template',
        label: 'Value text template',
        type: 'text',
        default: 'Syncing {value}% complete',
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['determinate', true],
        ['show-value', true],
        ['size', 'lg'],
        ...attrs(values, {
          value: 'value',
          template: 'value-text-template',
        }),
      ]);
      const readout = paragraph(doc, '');
      readout.style.fontFamily = 'monospace';
      readout.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        readout.textContent = `aria-valuetext="${el.getAttribute('aria-valuetext') ?? ''}"`;
      });
      target.append(card(doc, el, readout));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '30'],
      ['value-text-template', 'Syncing {value}% complete'],
    ]),
);
