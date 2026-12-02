import {
  card,
  check,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 4h4l3 11 3-11h0l3 11 3-11h4l-5 16h-4l-2-7-2 7H7z"/></svg>',
)}`;
const BROKEN = 'data:image/png;base64,AAAA';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F11',
    title: 'Image and logo loader',
    description:
      'Uses an image as the spinner with fade, scale or turn effects and an optional progress mask that reveals it as work advances.',
    expectedBehavior:
      'The logo animates or is revealed from the bottom with the value. A broken image falls back to the ring.',
    controls: [
      choice('motion', 'Motion', 'fade', ['fade', 'scale', 'turn', 'none']),
      check('reveal', 'Reveal with value', true),
      num('value', 'Reveal value', 60, 0, 100),
      check('broken', 'Simulate a broken image'),
    ],
    render(target, { motion, reveal, value, broken }) {
      const doc = target.ownerDocument;
      const logo = spinner(doc, [
        ['size', 'xl'],
        ['label', 'Starting the app'],
        ['src', broken === true ? BROKEN : LOGO],
        ['image-motion', String(motion)],
        ['value', String(value)],
      ]);
      logo.toggleAttribute('reveal-progress', reveal === true);
      target.append(card(doc, logo));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['src', '/logo.svg'],
      ['image-motion', 'fade'],
      ['reveal-progress', true],
      ['value', '60'],
      ['label', 'Starting the app'],
    ]),
);
