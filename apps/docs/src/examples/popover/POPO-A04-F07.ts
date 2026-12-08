import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F07',
  'Confirm before closing',
  'With unsaved text the first close is refused; closing again discards.',
  {
    attributes: [['heading', 'Note']],
    setup: ({ pop, log, el }) => {
      const input = el('input', '', {
        'aria-label': 'Note',
      }) as HTMLInputElement;
      pop.append(input);
      let warned = false;
      pop.guard = () => {
        if (!input.value || warned) {
          warned = false;
          input.value = '';
          return true;
        }
        warned = true;
        log('Unsaved text: close again to discard');
        return false;
      };
    },
    code: "const input = el('input', '', { 'aria-label': 'Note' }) as HTMLInputElement;\npop.append(input);\nlet warned = false;\npop.guard = () => {\n  if (!input.value || warned) { warned = false; input.value = ''; return true; }\n  warned = true;\n  log('Unsaved text: close again to discard');\n  return false;\n};",
  },
);
