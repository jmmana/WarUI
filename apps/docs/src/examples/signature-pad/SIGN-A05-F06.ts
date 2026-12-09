import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F06',
  'Handedness and tablet comfort',
  'hand places the toolbar for left or right handed signers.',
  {
    setup: ({ s, button }) => {
      for (const hand of ['left', 'right'] as const)
        button(hand, () => {
          s.hand = hand;
          s.persistKey = 'war-demo-hand';
          localStorage.setItem('war-demo-hand-side', hand);
        });
      s.hand =
        (localStorage.getItem('war-demo-hand-side') as
          'left' | 'right' | null) ?? 'right';
    },
    code: "for (const hand of ['left', 'right'] as const) button(hand, () => { s.hand = hand; s.persistKey = 'war-demo-hand'; localStorage.setItem('war-demo-hand-side', hand); });\ns.hand = (localStorage.getItem('war-demo-hand-side') as 'left' | 'right' | null) ?? 'right';",
  },
);
