import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F08',
  'Toolbar and tool layout',
  'Choose the tools and put the toolbar above, below or hide it.',
  {
    attributes: [
      ['tools', 'pen eraser undo redo clear'],
      ['toolbar', 'top'],
    ],
    setup: ({ s, button }) => {
      for (const place of ['top', 'bottom', 'none'] as const)
        button(place, () => {
          s.toolbar = place;
        });
    },
    code: "for (const place of ['top', 'bottom', 'none'] as const) button(place, () => { s.toolbar = place; });",
  },
);
