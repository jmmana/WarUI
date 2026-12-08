import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A06-F08",
  "Trigger elevation / shadow levels (elevation=\"none\" | \"sm\" | \"md\" | \"lg\")",
  "elevation sets the shadow of the trigger.",
  {
    setup: ({ make }) => {
      for (const elevation of [0, 1, 2, 3]) {
        const node = make({ label: `elevation ${elevation}`, icon: '+' });
        node.elevation = elevation;
      }
    },
    code: "for (const elevation of [0, 1, 2, 3]) {\n  const node = make({ label: `elevation ${elevation}`, icon: '+' });\n  node.elevation = elevation;\n}",
  },
);
