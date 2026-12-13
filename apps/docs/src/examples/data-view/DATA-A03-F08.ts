import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F08',
  title: 'Error state template with retry',
  expected:
    'A failure replaces the content, or stays inline above the loaded items when the mode is inline. Retry re-runs the failed request.',
  controls: [choice('mode', 'Error mode', 'replace', ['replace', 'inline'])],
  attributes: (values) => [
    ['layout', 'list'],
    ['error-mode', String(values.mode ?? 'replace')],
  ],
  setup(element) {
    let calls = 0;
    element.errorTemplate = (error, retry, context) =>
      html`<span
          >${context.partial ? "Couldn't load more" : error.message}</span
        >
        <button type="button" @click=${retry}>Retry</button>`;
    element.data = () => {
      calls += 1;
      if (calls % 2 === 1 && calls > 1)
        return Promise.reject(new Error('Network failure'));
      return Promise.resolve(
        Array.from({ length: 5 }, (_, id) => ({ id, title: `Item ${id + 1}` })),
      );
    };
  },
});
