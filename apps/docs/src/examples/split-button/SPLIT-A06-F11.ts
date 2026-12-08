import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F11',
  'Z-index / layering token for floating menus over modals & sticky headers',
  '--war-split-z-index layers the menu above sticky content.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el('div', 'a layer at z-index 500', {
          style:
            'position:relative;z-index:500;inline-size:100%;padding:2rem;background:var(--war-color-surface-subtle)',
        }),
      );
      d.style.setProperty('--war-split-z-index', '600');
      button('Open', () => d.show());
    },
    code: "stage.append(el('div', 'a layer at z-index 500', { style: 'position:relative;z-index:500;inline-size:100%;padding:2rem;background:var(--war-color-surface-subtle)' }));\nd.style.setProperty('--war-split-z-index', '600');\nbutton('Open', () => d.show());",
  },
);
