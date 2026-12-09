import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A04-F05',
  'Reduced motion',
  'Reduce stops the hide transition and the loading animation.',
  {
    attributes: [
      ['position', 'sticky'],
      ['hide-on-scroll', true],
      ['loading', true],
    ],
    setup: ({ bar, button, frame }) => {
      frame();
      for (const value of ['auto', 'reduce'] as const)
        button(value, () => {
          bar.motion = value;
        });
    },
    code: "frame();\nfor (const value of ['auto', 'reduce'] as const) button(value, () => { bar.motion = value; });",
  },
);
