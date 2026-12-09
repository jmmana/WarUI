// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

test.each([
  ['PROG-A10-F03 Angular', 'packages/angular/src/generated/WarProgressBar.ts'],
  ['PROG-A10-F04 Vue', 'packages/vue/src/generated/WarProgressBar.ts'],
  [
    'PROG-A10-F05 Blazor',
    'dotnet/src/WarUI.Blazor/Generated/WarProgressBar.razor.cs',
  ],
])('%s wrapper exposes the new API', (_name, file) => {
  const url = new URL(`../../../../${file}`, import.meta.url);
  expect(readFileSync(fileURLToPath(url), 'utf8')).toMatch(/showEta/i);
});
