import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F06',
  title: 'Empty state template',
  expected:
    'A search with no matches shows reason filtered with the query and a clear button. Clearing the source shows reason no-data.',
  controls: [
    check('noMatch', 'Search text with no matches', true),
    check('empty', 'Clear the source data', false),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.data =
      values.empty === true
        ? []
        : Array.from({ length: 10 }, (_, id) => ({
            id,
            title: `Item ${id + 1}`,
          }));
    element.searchText = values.noMatch !== false ? 'zzz' : '';
    element.emptyTemplate = (ctx) =>
      ctx.reason === 'filtered'
        ? html`<p>No results for ${ctx.query}</p>
            <button type="button" @click=${() => ctx.clearFilters()}>
              Clear search
            </button>`
        : html`<p>Nothing here yet</p>`;
  },
});
