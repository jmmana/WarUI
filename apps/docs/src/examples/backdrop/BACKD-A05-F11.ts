import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F11',
    title: 'Touch and magnification',
    description:
      'On coarse pointers the layer buttons reach 44 px, text wraps instead of scrolling sideways and the content scrolls inside the layer.',
    expectedBehavior:
      'Zoom to 400 percent: nothing needs horizontal scrolling.',
    controls: [check('long', 'Long content', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['close-button', 'top-end'],
        ['cancel-after', '1'],
        ['loading', true],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      if (v.long) {
        const p = doc.createElement('p');
        p.textContent =
          'A long paragraph that needs to wrap when zoomed. '.repeat(12);
        p.style.cssText =
          'background:var(--war-color-surface);color:var(--war-color-on-surface);padding:1rem;max-width:30rem';
        demo.backdrop.append(p);
      }
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['close-button', 'top-end'],
    ]),
);
