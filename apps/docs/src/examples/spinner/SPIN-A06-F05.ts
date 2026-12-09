import {
  attrs,
  card,
  choice,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F05',
    title: 'Visual indicator variants',
    description:
      'Renders five distinct GPU-composited indicator styles via `type`: `ring`, `dots`, `bars`, `orbit`, and `pulse`, all sharing identical status semantics.',
    expectedBehavior:
      'Switching between `ring`, `dots`, `bars`, `orbit`, and `pulse` updates the indicator smoothly without layout shifts.',
    controls: [
      choice('type', 'Variant', 'ring', [
        'ring',
        'dots',
        'bars',
        'orbit',
        'pulse',
      ]),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const focal = card(
        doc,
        spinner(doc, [
          ['label', `Active: ${String(values.type)}`],
          ['label-placement', 'bottom'],
          ...attrs(values, { type: 'type', size: 'size' }),
        ]),
      );
      const gallery = card(
        doc,
        ...(['ring', 'dots', 'bars', 'orbit', 'pulse'] as const).map((kind) =>
          spinner(doc, [
            ['type', kind],
            ['size', String(values.size)],
            ['label', kind],
            ['label-placement', 'bottom'],
          ]),
        ),
      );
      target.append(panel(doc, focal, gallery));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'dots'],
      ['size', 'lg'],
      ['label', 'Loading'],
      ['label-placement', 'bottom'],
    ]),
);
