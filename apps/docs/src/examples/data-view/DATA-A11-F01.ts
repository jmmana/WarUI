import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { tokenSnippet } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A11-F01',
  title: 'Design token foundation via CSS custom properties',
  expected:
    'Changing a token updates the --war-dv-* variable on the host. The view repaints with no data reload. getTokenValue returns the computed value.',
  controls: [
    choice('header', 'headerBg', 'var(--war-color-surface)', [
      'var(--war-color-surface)',
      'var(--war-color-surface-subtle)',
      'var(--war-color-surface-variant)',
    ]),
    choice('padding', 'padding', '0.75rem', ['0.25rem', '0.75rem', '1.5rem']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    const tokens = {
      'header-bg': String(values.header),
      'cell-padding-inline': String(values.padding),
    };
    element.theme = { tokens };
    element.data = Array.from({ length: 50 }, (_, id) => ({
      id,
      name: `Employee ${id}`,
    }));
    log(tokenSnippet(tokens));
    button('getTokenValue', () => log(element.getTokenValue('header-bg')));
  },
});
