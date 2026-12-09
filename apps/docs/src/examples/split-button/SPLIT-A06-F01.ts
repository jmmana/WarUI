import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F01',
  'Semantic CSS custom property (--war-split-*) design token architecture',
  '--war-split tokens set height, padding and radius.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.tokens{--war-split-height:3rem;--war-split-radius:999px;--war-split-padding-inline:1.5rem}',
        ),
      );
      button('Toggle tokens', () => d.classList.toggle('tokens'));
    },
    code: "stage.append(el('style', '.tokens{--war-split-height:3rem;--war-split-radius:999px;--war-split-padding-inline:1.5rem}'));\nbutton('Toggle tokens', () => d.classList.toggle('tokens'));",
  },
);
