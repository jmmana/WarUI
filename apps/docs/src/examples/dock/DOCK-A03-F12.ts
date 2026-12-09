import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F12',
  'Tab sizing and truncation',
  'Tabs size to their text, to a fixed width, equally, or shrink; long titles are truncated.',
  {
    setup: ({ s, log, button }) => {
      for (const mode of ['auto', 'fixed', 'equal', 'shrink'] as const)
        button(mode, () => {
          s.tabSizing = mode;
          log(`tabSizing: ${mode}`);
        });
    },
    code: "for (const mode of ['auto', 'fixed', 'equal', 'shrink'] as const)\n  button(mode, () => {\n    s.tabSizing = mode;\n    log(`tabSizing: ${mode}`);\n  });",
  },
);
