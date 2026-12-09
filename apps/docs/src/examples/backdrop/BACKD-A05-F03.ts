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
    featureId: 'BACKD-A05-F03',
    title: 'Focus management',
    description:
      'A modal traps Tab inside the content, focus returns to where it was and focus-fallback names the target if that element is gone.',
    expectedBehavior: 'Tab past the last button: focus wraps to the first.',
    controls: [check('trap', 'Trap focus', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['focus-content', true],
        ...(v.trap ? ([['trap-focus', true]] as const) : []),
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      for (const name of ['One', 'Two']) {
        const b = doc.createElement('button');
        b.textContent = name;
        demo.backdrop.append(b);
      }
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['modal', true],
      ['focus-fallback', '#start'],
    ]),
);
