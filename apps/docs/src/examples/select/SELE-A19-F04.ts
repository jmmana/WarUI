import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F04',
  'Bottom-Sheet Picker Mode',
  'The list opens as a sheet at the bottom. The breakpoint is raised here so desktops show it too.',
  {
    attributes: [
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
