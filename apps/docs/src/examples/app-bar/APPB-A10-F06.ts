import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A10-F06',
  'Vue component with v-model',
  'searchValue works as a two-way model through war-search-input.',
  {
    attributes: [
      ['show-search', true],
      ['menu-button', 'never'],
    ],
    setup: ({ bar, button, el }) => {
      bar.items = [];
      bar.searchValue = 'warui';
      const mirror = el('output', 'model: warui');
      bar.addEventListener('war-search-input', (event) => {
        bar.searchValue = (
          event as CustomEvent<{ value: string }>
        ).detail.value;
        mirror.textContent = `model: ${bar.searchValue}`;
      });
      button('Set model from code', () => {
        bar.searchValue = 'from the host';
        mirror.textContent = `model: ${bar.searchValue}`;
      });
    },
    code: "bar.items = [];\nbar.searchValue = 'warui';\nconst mirror = el('output', 'model: warui');\nbar.addEventListener('war-search-input', (event) => {\n  bar.searchValue = (event as CustomEvent<{ value: string }>).detail.value;\n  mirror.textContent = `model: ${bar.searchValue}`;\n});\nbutton('Set model from code', () => { bar.searchValue = 'from the host'; mirror.textContent = `model: ${bar.searchValue}`; });",
  },
);
