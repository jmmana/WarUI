import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F10',
  title: 'Item separators template',
  expected:
    'A date divider appears only where the date changes. Separators never appear before the first or after the last item.',
  controls: [
    choice('mode', 'Separator', 'date divider', [
      'none',
      'line',
      'date divider',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    const mode = String(values.mode ?? 'date divider');
    element.showSeparators = mode !== 'none';
    element.separatorTemplate = ({ prev, next }) =>
      mode === 'line'
        ? html`<hr />`
        : prev.day === next.day
          ? null
          : html`${String(next.day)}`;
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      title: `Message ${id + 1}`,
      day: id < 4 ? 'Yesterday' : 'Today',
    }));
  },
});
