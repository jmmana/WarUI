import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

interface DescribeChip extends HTMLElement {
  describe(): string;
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F05',
    title: 'Data as text alternative',
    description:
      'text-alternative (hidden | visible | assistive) exposes the complete chip state produced by describe() in the DOM and links it with aria-describedby.',
    expectedBehavior:
      'Switching visibility shows or hides the visible text form while describe() always reflects the current visual state.',
    controls: [
      choice('visibility', 'Visibility (text-alternative)', 'visible', [
        'hidden',
        'visible',
        'assistive',
      ]),
      check('selected', 'Selected', true),
      choice('status', 'Status', 'active', ['active', 'warning', 'error']),
    ],
    render(target, { visibility, selected, status }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['variant', 'filter'],
        ['label', 'Design'],
        ['count', '5'],
        ['status', String(status)],
        ['text-alternative', String(visibility)],
      ];
      if (selected) attrs.push(['selected', true]);
      const el = chip(doc, '', attrs) as DescribeChip;
      const summary = readout(doc, 'describe(): ...');
      const refresh = (): void => {
        summary.textContent = `describe(): ${el.describe()}`;
      };
      el.addEventListener('war-change', () => {
        void el.updateComplete?.then(refresh);
      });
      target.append(row(doc, el), summary);
      void el.updateComplete?.then(refresh);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'filter'],
      ['label', 'Design'],
      ['count', '5'],
      ['status', 'active'],
      ['text-alternative', 'visible'],
    ]),
);
