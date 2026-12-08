import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F06',
  'Responsive Mode Breakpoints',
  'Below the breakpoint a sheet, above it a dropdown.',
  {
    attributes: [['mobile-mode', 'sheet']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Breakpoint 4000': (el) => (el.mobileBreakpoint = 4000),
      'Breakpoint 640': (el) => (el.mobileBreakpoint = 640),
    },
  },
);
