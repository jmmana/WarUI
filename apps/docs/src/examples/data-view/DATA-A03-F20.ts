import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F20',
  title: 'Responsive template switching by container size',
  expected:
    'The template switches at the container thresholds with an 8px hysteresis, keeping focus and scroll position.',
  controls: [
    choice('threshold', 'Wide breakpoint (px)', '480', ['320', '480', '640']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.breakpoints = { 0: {}, [String(values.threshold ?? '480')]: {} };
    element.responsiveTemplates = {
      '0': (item) => html`<strong>${String(item.name)}</strong>`,
      [String(values.threshold ?? '480')]: (item) =>
        html`<strong>${String(item.name)}</strong>
          <span>${String(item.role)}</span>
          <button type="button">Contact</button>`,
    };
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Contact ${id + 1}`,
      role: 'Engineer',
    }));
  },
});
