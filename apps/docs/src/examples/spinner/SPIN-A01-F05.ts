import {
  attrs,
  card,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F05',
    title: 'Orbit and dual ring',
    description:
      'Two or three rings with satellites that turn at their own speed and direction.',
    expectedBehavior:
      'Each ring turns at its own signed speed in turns per second; negative speeds reverse and zero stops a ring.',
    controls: [
      num('orbits', 'Orbits', 3, 1, 3),
      num('speed1', 'Speed of orbit 1', 1, -3, 3),
      num('speed2', 'Speed of orbit 2', -0.75, -3, 3),
      num('speed3', 'Speed of orbit 3', 0.5, -3, 3),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const speeds = [values.speed1, values.speed2, values.speed3].join(',');
      target.append(
        card(
          doc,
          spinner(doc, [
            ['type', 'orbit'],
            ['size', 'xl'],
            ['label', 'Starting up'],
            ['orbit-speeds', speeds],
            ...attrs(values, { orbits: 'orbits' }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'orbit'],
      ['orbits', '3'],
      ['orbit-speeds', '1,-0.75,0.5'],
      ['label', 'Starting up'],
    ]),
);
