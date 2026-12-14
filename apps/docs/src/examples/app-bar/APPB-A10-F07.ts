import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A10-F07',
  'Blazor component and navigation',
  'Search submit hands the value to the host navigation.',
  {
    attributes: [
      ['show-search', true],
      ['menu-button', 'never'],
    ],
    setup: ({ bar, log }) => {
      bar.items = [];
      bar.searchAction = '/search';
      bar.searchName = 'q';
      bar.addEventListener('war-search-submit', (event) => {
        const { value } = (event as CustomEvent<{ value: string }>).detail;
        log(
          `NavigationManager.NavigateTo("/search?q=${encodeURIComponent(value)}")`,
        );
      });
    },
    code: "bar.items = [];\nbar.searchAction = '/search';\nbar.searchName = 'q';\nbar.addEventListener('war-search-submit', (event) => {\n  const { value } = (event as CustomEvent<{ value: string }>).detail;\n  log(`NavigationManager.NavigateTo(\"/search?q=${encodeURIComponent(value)}\")`);\n});",
  },
);
