import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A01-F03",
  "Trigger activation modes (triggerMode=\"click\" | \"hover\" | \"focus\" | \"hover-and-click\")",
  "The dial opens on click, on hover, on focus or a combination.",
  {
    setup: ({ make }) => {
      for (const trigger of ['click', 'hover', 'focus', 'hover click']) {
        const node = make({ label: trigger, extended: '' });
        node.trigger = trigger;
      }
    },
    code: "for (const trigger of ['click', 'hover', 'focus', 'hover click']) {\n  const node = make({ label: trigger, extended: '' });\n  node.trigger = trigger;\n}",
  },
);
