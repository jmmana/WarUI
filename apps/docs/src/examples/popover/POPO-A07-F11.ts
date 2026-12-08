import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F11',
  'Touch and magnification',
  '44 px targets and text at 150 percent still fit the window.',
  {
    attributes: [
      ['closable', true],
      ['heading', 'Large'],
    ],
    setup: ({ pop }) => {
      pop.style.setProperty('--war-popover-target-size', '44px');
      pop.style.setProperty('--war-popover-font-scale', '1.5');
      pop.actions = [{ id: 'ok', label: 'OK', severity: 'primary' }];
    },
    code: "pop.style.setProperty('--war-popover-target-size', '44px');\npop.style.setProperty('--war-popover-font-scale', '1.5');\npop.actions = [{ id: 'ok', label: 'OK', severity: 'primary' }];",
  },
);
