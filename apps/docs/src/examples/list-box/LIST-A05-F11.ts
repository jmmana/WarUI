import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F11',
  'Theming of list states',
  'Style selected, disabled and active rows through parts and properties.',
  {
    attributes: [
      ['label', 'States'],
      ['value', 'apple'],
    ],
    setup: ({ s, stage, button, el }) => {
      stage.append(
        el('style', '.lb-theme::part(option){border-bottom:1px dashed}'),
      );
      button('Selected colour', () =>
        s.style.setProperty(
          '--war-list-box-selected-bg',
          'var(--war-color-warning, khaki)',
        ),
      );
      button('Dashed rows', () => {
        s.classList.toggle('lb-theme');
      });
    },
    code: "stage.append(el('style', '.lb-theme::part(option){border-bottom:1px dashed}'));\nbutton('Selected colour', () => s.style.setProperty('--war-list-box-selected-bg', 'var(--war-color-warning, khaki)'));\nbutton('Dashed rows', () => { s.classList.toggle('lb-theme'); });",
  },
);
