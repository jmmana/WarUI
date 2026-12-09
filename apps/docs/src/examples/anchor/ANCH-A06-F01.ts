import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F01',
  'Design tokens',
  '--war-anchor tokens restyle the list.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.tokens{--war-anchor-accent:var(--war-color-success);--war-anchor-indent:1.5rem;--war-anchor-rail-color:var(--war-color-success)}',
        ),
      );
      button('Toggle tokens', () => d.classList.toggle('tokens'));
    },
    code: "stage.append(el('style', '.tokens{--war-anchor-accent:var(--war-color-success);--war-anchor-indent:1.5rem;--war-anchor-rail-color:var(--war-color-success)}'));\nbutton('Toggle tokens', () => d.classList.toggle('tokens'));",
  },
);
