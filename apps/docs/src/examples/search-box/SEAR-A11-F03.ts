import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F03',
  'Incremental updates and animation',
  'A live feed can be paused; animation is optional.',
  {
    attributes: [
      ['label', 'Focus and type "item"'],
      ['animated', true],
    ],
    setup: (box) => {
      let tick = 0;
      const feed = () => {
        tick += 1;
        box.suggestions = Array.from(
          { length: 4 },
          (_, i) => `item ${tick + i}`,
        );
        if (box.isConnected) setTimeout(feed, 1500);
      };
      setTimeout(feed, 0);
    },
    actions: [
      ['pause()', (box) => box.pause()],
      ['resume()', (box) => box.resume()],
      [
        'Toggle animation',
        (box) => {
          box.animated = !box.animated;
        },
      ],
    ],
    readout: (box) =>
      `paused: ${box.getState().paused} · animated: ${box.animated}`,
  },
);
