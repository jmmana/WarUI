import {
  attrs,
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F01',
    title: 'Size presets',
    description:
      'Offers extra-small to extra-large presets (`xs`, `sm`, `md`, `lg`, `xl`) that set diameter, stroke and label size together.',
    expectedBehavior:
      'The spinner diameter, stroke weight and visible label scale together for each preset while semantics stay unchanged.',
    controls: [
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['label', 'Loading'],
            ['label-position', 'bottom'],
            ...attrs(values, { size: 'size' }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'lg'],
      ['label', 'Loading'],
      ['label-position', 'bottom'],
    ]),
);
