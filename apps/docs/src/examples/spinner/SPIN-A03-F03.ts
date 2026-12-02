import {
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';
import { choice } from '../../lib/element-example.js';

const COLORS = ['theme', 'rgb(0 0 0)', 'rgb(0 60 120)', 'rgb(255 255 255)'];

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F03',
    title: 'Backdrop styling',
    description:
      'Controls the colour, opacity and blur of the layer behind the spinner. Opacity and blur are independent, the colour follows the theme by default and blur is optional.',
    expectedBehavior:
      'The backdrop changes as the controls change; a strong backdrop hides the content, a soft one keeps context.',
    controls: [
      choice('color', 'Colour', 'theme', COLORS),
      num('opacity', 'Opacity (0–1)', 0.6, 0, 1),
      num('blur', 'Blur (px)', 2, 0, 40),
    ],
    render(target, { color, opacity, blur }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['label', 'Refreshing charts'],
        ['backdrop-opacity', String(opacity)],
        ['backdrop-blur', String(blur)],
        ...(color === 'theme' ? [] : ([['backdrop-color', String(color)]] as const)),
      ]);
      target.append(
        panel(
          doc,
          paragraph(doc, 'Revenue by region'),
          paragraph(doc, 'EMEA 42% · APAC 33% · AMER 25%'),
          paragraph(doc, 'The text stays readable while the loader is on.'),
          spinner,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['backdrop-opacity', '0.6'],
      ['backdrop-blur', '2'],
    ]),
);
