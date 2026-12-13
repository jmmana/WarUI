import { selectPortalTarget } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F09',
  'Portal / appendTo target',
  'Inline, body or a custom container such as #overlay-root.',
  {
    attributes: [['label', 'Portal / appendTo target']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectPortalTarget('inline', document).kind,
        selectPortalTarget('body', document).kind,
        selectPortalTarget('#overlay-root', document).kind,
      ]),
  },
);
