import {
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const SVG = 'http://www.w3.org/2000/svg';
const ARTWORK: Record<string, string> = {
  star: 'M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z',
  diamond: 'M12 2l10 10-10 10L2 12z',
};

function symbol(doc: Document, name: string): Element {
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('slot', 'artwork');
  svg.setAttribute('width', '32');
  svg.setAttribute('height', '32');
  const path = doc.createElementNS(SVG, 'path');
  path.setAttribute('d', ARTWORK[name] ?? '');
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
}

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F10',
    title: 'Custom artwork slot',
    description:
      'Place your own SVG or element in the artwork slot; the component supplies the rotate, pulse or bounce motion.',
    expectedBehavior:
      'The symbol moves with the chosen motion. Choosing "none" removes the artwork and the default ring returns.',
    controls: [
      choice('motion', 'Motion', 'rotate', ['rotate', 'pulse', 'bounce', 'none']),
      choice('artwork', 'Artwork', 'star', ['star', 'diamond', 'none']),
    ],
    render(target, { motion, artwork }) {
      const doc = target.ownerDocument;
      const host = spinner(doc, [
        ['size', 'xl'],
        ['label', 'Loading'],
        ['artwork-motion', String(motion)],
      ]);
      if (artwork !== 'none') host.append(symbol(doc, String(artwork)));
      target.append(card(doc, host));
    },
  },
  (frame) =>
    spinnerSource(
      frame,
      '<svg slot="artwork" viewBox="0 0 24 24" width="32" height="32"><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" fill="currentColor" /></svg>',
      [
        ['artwork-motion', 'rotate'],
        ['label', 'Loading'],
      ],
    ),
);
