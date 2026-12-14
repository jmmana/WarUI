import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F17',
  title: 'Rich template context and helpers',
  expected:
    'Checkboxes reflect the selection, dates and numbers follow the locale, and Remove deletes the item and moves focus to the next one.',
  controls: [
    choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
    choice('mode', 'Selection mode', 'multi', ['none', 'single', 'multi']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale ?? 'en-US')],
    ['selection-mode', String(values.mode ?? 'multi')],
  ],
  setup(element) {
    element.itemTemplate = (item, _index, ctx) => html`
      <label>
        <input
          type="checkbox"
          aria-label=${`Select ${String(item.title)}`}
          .checked=${ctx.selected}
          @change=${() => ctx.actions.toggle()}
        />
        ${String(item.title)}
      </label>
      <time>${ctx.format.date(item.date, { dateStyle: 'medium' })}</time>
      <span>${ctx.format.number(item.amount)}</span>
      <button type="button" @click=${() => ctx.actions.remove()}>Remove</button>
    `;
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      title: `Card ${id + 1}`,
      date: `2026-0${id + 1}-15`,
      amount: 1234.5 * (id + 1),
    }));
  },
});
