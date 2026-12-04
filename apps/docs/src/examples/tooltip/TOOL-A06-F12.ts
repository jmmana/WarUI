import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F12',
    title: 'Loading skeleton',
    description:
      'Reserve space and avoid flicker while the tooltip fetches its content.',
    expectedBehavior:
      'Select Load details. The placeholder keeps its space and minimum display time, even when the simulated request resolves quickly.',
    controls: [
      numeric('delay', 'Simulated loading time in milliseconds', 100, 30, 1500),
    ],
    render(target, { delay }) {
      const { stage, button, tip } = demo(target);
      const action = button('Report details');
      const tooltip = tip(action, {
        skeleton: true,
        skeletonMinDuration: 400,
        trigger: 'manual',
        content: 'Select Load details.',
      });
      stage.append(
        button('Load details', () => {
          tooltip.show();
          void tooltip.loadContent(
            (signal) =>
              new Promise((resolve, reject) => {
                const timer = setTimeout(
                  () => resolve('Report ready to download.'),
                  Number(delay),
                );
                signal.addEventListener(
                  'abort',
                  () => {
                    clearTimeout(timer);
                    reject(signal.reason);
                  },
                  { once: true },
                );
              }),
          );
        }),
      );
    },
  },
  '<button type="button">Report details</button>',
  [
    ['skeleton', true],
    ['loading', true],
    ['content', 'Report ready to download.'],
  ],
);
