import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F08',
    title: 'Imperative service',
    description:
      'backdropService.show() starts a counted request on one shared backdrop; the returned function ends it.',
    expectedBehavior:
      'Start two requests and end them: it hides after the last.',
    controls: [check('message', 'Show a message', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, []);
      void demo.backdrop;
      const service = import('@warlockcode/warui');
      const ends: (() => void)[] = [];
      for (const [text, run] of [
        [
          'Start request',
          async () => {
            const { backdropService } = (await service) as unknown as {
              backdropService: { show(r?: { message?: string }): () => void };
            };
            ends.push(
              backdropService.show(v.message ? { message: 'Working' } : {}),
            );
          },
        ],
        ['End request', () => ends.pop()?.()],
      ] as const) {
        const b = doc.createElement('button');
        b.textContent = text;
        b.addEventListener('click', () => void run());
        demo.stage.append(b);
      }
    },
  },
  (frame) => backdropSource(frame, '', []),
);
