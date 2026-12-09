import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { iconButtonColorScale } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'palette selects a sequential, diverging or categorical scale built from tokens; iconButtonColorScale() returns the steps.',
    expectedBehavior: 'The visual changes colours.',
    controls: [
      choice('palette', 'Palette', 'categorical', [
        'default',
        'sequential',
        'diverging',
        'categorical',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const steps = iconButtonColorScale(String(v.palette), 5);
      const buttons = steps.map((_, i) =>
        iconButton(doc, `Step ${i + 1}`, [
          ['icon', 'circle'],
          ['palette', String(v.palette)],
        ]),
      );
      steps.forEach((color, i) =>
        buttons[i]?.style.setProperty('--war-icon-button-fill', color),
      );
      target.append(row(doc, ...buttons));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['palette', 'categorical'],
    ]),
);
