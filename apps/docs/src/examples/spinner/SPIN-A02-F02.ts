import {
  attrs,
  choice,
  num,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F02',
    title: 'Custom and relative sizing',
    description:
      'Accepts any CSS length, including `em` and `%` values, so the spinner can match surrounding text or fill a percentage of its parent while staying square.',
    expectedBehavior:
      'Em values follow the container font size, percentage values follow the parent width, and the spinner keeps a 1:1 aspect ratio.',
    controls: [
      choice('size', 'Size value', '1.25em', ['1em', '1.25em', '24px', '3rem', '20%']),
      num('fontSize', 'Font size (px)', 16, 12, 36),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const line = doc.createElement('p');
      line.style.margin = '0';
      line.style.fontSize = `${Number(values.fontSize)}px`;
      line.style.display = 'flex';
      line.style.alignItems = 'center';
      line.style.gap = 'var(--war-space-sm)';
      line.append(
        spinner(doc, [
          ['label', 'Checking availability'],
          ...attrs(values, { size: 'size' }),
        ]),
        doc.createTextNode('Checking availability in your workspace.'),
      );
      target.append(panel(doc, line));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', '1.25em'],
      ['label', 'Checking availability'],
    ]),
);
