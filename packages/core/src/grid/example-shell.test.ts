import { describe, expect, it, vi } from 'vitest';
import {
  apiRefs,
  createDocsExample,
  exampleConfigDefaults,
  normalizeExampleConfig,
  renderSource,
} from './example-shell.js';

describe('example shell config', () => {
  it('uses defaults for stale or invalid values', () => {
    expect(normalizeExampleConfig(undefined)).toEqual(exampleConfigDefaults);
    expect(
      normalizeExampleConfig({
        rows: 7,
        columns: 99,
        theme: 'neon',
        density: 1,
      }),
    ).toEqual(exampleConfigDefaults);
  });
  it('accepts numeric strings from a URL', () => {
    expect(
      normalizeExampleConfig({ rows: '1000', columns: '2' }),
    ).toMatchObject({ rows: 1000, columns: 2 });
    expect(normalizeExampleConfig({ rows: '0' }).rows).toBe(0);
  });
});

describe('renderSource and apiRefs', () => {
  it('reflects the exact options for every framework', () => {
    const config = normalizeExampleConfig({
      rows: 1000,
      columns: 2,
      theme: 'dark',
      density: 'compact',
    });
    for (const f of ['html', 'react', 'angular', 'vue', 'blazor'] as const) {
      const text = renderSource(config, f);
      expect(text).toContain('1000');
      expect(text).toContain('dark');
      expect(text).toContain('compact');
    }
    expect(renderSource(config)).toContain("{ id: 'name', field: 'name' }");
    expect(renderSource(config)).not.toContain("id: 'email'");
  });
  it('links every referenced option', () => {
    const refs = apiRefs(exampleConfigDefaults);
    expect(refs.map((r) => r.name)).toContain('data-war-theme');
    expect(refs.every((r) => r.href.startsWith('/components/grid/'))).toBe(
      true,
    );
  });
});

describe('createDocsExample', () => {
  it('notifies once per change and resets', () => {
    const onConfigChange = vi.fn();
    const shell = createDocsExample({ onConfigChange });
    shell.setConfig({ rows: 1000 });
    shell.setConfig({ rows: 1000 });
    expect(onConfigChange).toHaveBeenCalledTimes(1);
    expect(shell.getSource()).toContain('length: 1000');
    expect(shell.getAnnouncement()).toContain('1000 rows');
    shell.reset();
    expect(shell.getConfig()).toEqual(exampleConfigDefaults);
    expect(onConfigChange).toHaveBeenCalledTimes(2);
  });
  it('describes the empty state for zero rows', () => {
    const shell = createDocsExample({ exampleConfig: { rows: 0 } });
    expect(shell.getExpectedBehavior()).toContain('empty-state');
  });
  it('switches framework', () => {
    const shell = createDocsExample();
    shell.setFramework('vue');
    expect(shell.getSource()).toContain('<template>');
  });
});
