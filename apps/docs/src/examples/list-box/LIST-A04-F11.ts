import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F11',
  'Copy and paste of options',
  'Copy the selection as text and paste text to select options.',
  {
    attributes: [
      ['label', 'Copy and paste'],
      ['multiple', true],
      ['clipboard', true],
      ['value', 'apple,pear'],
    ],
    setup: ({ s, log, button }) => {
      button('copySelection()', () => log(s.copySelection()));
      button('pasteSelection("Cherry, Mango")', () =>
        log(`matched ${s.pasteSelection('Cherry, Mango')}`),
      );
    },
    code: "button('copySelection()', () => log(s.copySelection()));\nbutton('pasteSelection(\"Cherry, Mango\")', () => log(`matched ${s.pasteSelection('Cherry, Mango')}`));",
  },
);
