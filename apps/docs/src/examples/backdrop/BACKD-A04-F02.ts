import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F02',
    title: 'Use with drawers and sheets',
    description:
      'edge places the content on a side or edge and slides it in; the edge is data.',
    expectedBehavior: 'Choosing an edge slides the panel from that side.',
    controls: [
      choice('edge', 'Edge', 'end', ['start', 'end', 'top', 'bottom']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['edge', String(v.edge)],
      ]);
      const card = doc.createElement('div');
      card.textContent = 'Dialog content';
      card.style.cssText =
        'background:var(--war-color-surface);color:var(--war-color-on-surface);padding:1rem';
      demo.backdrop.append(card);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['edge', 'end'],
    ]),
);
