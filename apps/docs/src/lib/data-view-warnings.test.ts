/** Checks of the DATA-A14-F10 warnings that read files of the repository. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  loadDataViewWarnings,
  type WarDataViewWarning,
} from '../../../../packages/components/src/components/data-view/dev-warnings.js';
import type { WarDataView } from '../../../../packages/components/src/components/data-view/war-data-view.js';
import entries from './data-view-reference/reference.json';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(
  here,
  '../../../../packages/components/src/components/data-view',
);

describe('war-data-view configuration warnings', () => {
  it('take no option of the reference for a misspelt one', async () => {
    loadDataViewWarnings();
    const view = document.createElement('war-data-view') as WarDataView;
    const sent: WarDataViewWarning[] = [];
    view.onWarning = (warning) => sent.push(warning);
    for (const { kind, name } of entries)
      if (kind === 'option' && !(name in view))
        Object.assign(view, { [name]: undefined });
    document.body.append(view);
    await view.updateComplete;
    view.remove();
    expect(sent).toEqual([]);
  });

  it('are not reached from the component, so they ship only when imported', () => {
    const seen = new Set<string>();
    const visit = (file: string): void => {
      if (seen.has(file) || !existsSync(file)) return;
      seen.add(file);
      // Static and dynamic imports; type imports are erased.
      const imports = readFileSync(file, 'utf8')
        .replace(/import type [\s\S]*?;/g, '')
        .matchAll(/(?:from\s+|import\(\s*|^import\s+)'(\.[^']+)\.js'/gm);
      for (const [, path] of imports)
        visit(`${resolve(dirname(file), path!)}.ts`);
    };
    visit(resolve(source, 'war-data-view.ts'));
    expect(seen.size).toBeGreaterThan(50);
    expect([...seen].filter((file) => file.includes('dev-warnings'))).toEqual(
      [],
    );
  });
});
