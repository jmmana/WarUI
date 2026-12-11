import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F24',
  'Platform-aware modifiers',
  'Switch the platform: mod is Cmd on mac, Ctrl elsewhere.',
  {
    options: plain,
    attributes: [multi],
    actions: {
      Mac: (el) => (el.platform = 'mac'),
      Windows: (el) => (el.platform = 'windows'),
    },
    state: (el) => `platform: ${String(el.platform)}`,
  },
);
