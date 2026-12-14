import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F05',
  title: 'Toolbar slot',
  expected:
    'Toolbar controls change the view directly. The bulk-action button appears only while items are selected.',
  controls: [
    choice('position', 'Toolbar position', 'top', ['top', 'bottom']),
    check('toolbar', 'Show toolbar', true),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['toolbar-position', String(values.position ?? 'top')],
  ],
  setup(element, values) {
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      title: `Item ${id + 1}`,
    }));
    if (values.toolbar === false) return;
    element.slots = {
      toolbar: (ctx) => html`
        <input
          type="search"
          aria-label="Search"
          .value=${ctx.query}
          @input=${(event: Event) =>
            ctx.setQuery((event.target as HTMLInputElement).value)}
        />
        <button type="button" @click=${() => ctx.setSort('title', 'desc')}>
          Sort
        </button>
        ${
          ctx.selectedCount > 0
            ? html`<button type="button">Delete ${ctx.selectedCount}</button>`
            : ''
        }
      `,
    };
  },
});
