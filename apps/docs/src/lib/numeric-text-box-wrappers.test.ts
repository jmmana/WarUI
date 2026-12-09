// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// Resolve from this file: CI runs the docs project with apps/docs as cwd.
const root = new URL('../../../../', import.meta.url);
const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, root)), 'utf8');

it('NUME-A10-F03 the Angular wrapper supports ngModel', () => {
  const source = read('packages/angular/src/generated/WarNumericTextBox.ts');
  expect(source).toContain('NG_VALUE_ACCESSOR');
  expect(source).toContain('war-numeric-text-box-angular');
});

it('NUME-A10-F04 the Vue wrapper supports v-model', () => {
  const source = read('packages/vue/src/generated/WarNumericTextBox.ts');
  expect(source).toContain('modelValue');
  expect(source).toContain("'update:modelValue'");
});

it('NUME-A10-F05 the Blazor component supports @bind-Value', () => {
  const source = read(
    'dotnet/src/WarUI.Blazor/Generated/WarNumericTextBox.razor.cs',
  );
  expect(source).toContain('EventCallback<JsonElement?> ValueChanged');
  expect(source).toContain('OnChange');
});
