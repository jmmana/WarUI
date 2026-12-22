// @vitest-environment node
import { createElement as h } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';

const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const { renderToString } = sampleRequire('react-dom/server') as {
  renderToString: (node: unknown) => string;
};

test('the adapters import and render on a server without a DOM', async () => {
  const { WarButton } = await import('./generated/WarButton.js');
  const { WarComboBox } = await import('./generated/WarComboBox.js');
  const { WarDrawer } = await import('./generated/WarDrawer.js');
  const { WarScatterChart } = await import('./generated/WarScatterChart.js');
  expect(typeof document).toBe('undefined');
  const html = renderToString(
    h(
      'div',
      null,
      h(WarButton, { className: 'save' }, 'Save'),
      h(WarComboBox, { value: 'a' }),
      h(WarDrawer, { headerContent: 'Top' }, 'Body'),
      h(WarScatterChart, { data: [[1, 2]] }),
    ),
  );
  expect(html).toContain('<war-button class="save">Save</war-button>');
  expect(html).toContain(
    '<span slot="header" style="display:contents">Top</span>',
  );
  expect(html).toContain('<war-scatter-chart></war-scatter-chart>');
});
