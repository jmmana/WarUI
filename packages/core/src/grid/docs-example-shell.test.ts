import { describe, expect, it } from 'vitest';
import { createGridDocsExampleShell } from './docs-example-shell.js';

describe('docs example shell', () => {
  it('regenerates source and notifies on config change', () => {
    const shell = createGridDocsExampleShell({
      id: 'a',
      config: { rows: 20 },
      apiRefs: ['x'],
      expectedBehavior: 'ok',
      renderSource: (c) => `rows=${String(c.rows)}`,
    });
    const seen: string[] = [];
    shell.onConfigChange((s) => seen.push(s.source));
    shell.setConfig({ rows: 5 });
    expect(seen).toEqual(['rows=5']);
    expect(shell.state.config.rows).toBe(5);
  });
});
