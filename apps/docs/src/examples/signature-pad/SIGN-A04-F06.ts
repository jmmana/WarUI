import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F06',
  'Initials and multiple marks',
  'Small pads collect initials beside the full signature.',
  {
    setup: ({ s, make }) => {
      s.label = 'Full signature';
      for (const page of [1, 2]) {
        const pad = make();
        pad.label = `Initials, page ${page}`;
        pad.padWidth = 200;
        pad.padHeight = 100;
        pad.toolbar = 'none';
        pad.style.maxInlineSize = '12rem';
      }
    },
    code: "s.label = 'Full signature';\nfor (const page of [1, 2]) { const pad = make(); pad.label = `Initials, page ${page}`; pad.padWidth = 200; pad.padHeight = 100; pad.toolbar = 'none'; pad.style.maxInlineSize = '12rem'; }",
  },
);
