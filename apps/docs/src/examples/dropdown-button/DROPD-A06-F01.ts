import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F01',
  'Design tokens',
  'CSS custom properties restyle every dropdown button.',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.tokens{--war-dropdown-button-height:3rem;--war-dropdown-button-radius:999px;--war-dropdown-button-padding-inline:1.5rem}',
        ),
      );
      button('Toggle tokens', () => d.classList.toggle('tokens'));
    },
    code: "stage.append(el('style', '.tokens{--war-dropdown-button-height:3rem;--war-dropdown-button-radius:999px;--war-dropdown-button-padding-inline:1.5rem}'));\nbutton('Toggle tokens', () => d.classList.toggle('tokens'));",
  },
);
