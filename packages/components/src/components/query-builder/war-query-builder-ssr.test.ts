// @vitest-environment node
import { expect, it } from 'vitest';

it('renders the rules and the summary on the server', async () => {
  await import('../../ssr.js');
  const { render } = await import('@lit-labs/ssr');
  const { collectResult } = await import('@lit-labs/ssr/lib/render-result.js');
  const { html } = await import('lit');
  await import('./full.js');
  const fields = [{ name: 'age', label: 'Age', type: 'number' as const }];
  const value = {
    join: 'and' as const,
    items: [{ field: 'age', op: 'greaterThan', value: 30 }],
  };
  const page = await collectResult(
    render(html`<war-query-builder
      show-summary
      .fields=${fields}
      .value=${value}
    ></war-query-builder>`),
  );
  expect(page).toContain('Age is greater than 30');
  expect(page).toContain('Rule 1 of 1, Age');
});
