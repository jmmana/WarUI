// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { renderBlazor } from './blazor.ts';
import { analyzeFixture } from './fixture-manifest.ts';
import { readElements } from './model.ts';

const committed = (name: string) =>
  readFileSync(
    new URL(`../../dotnet/src/WarUI.Blazor/Generated/${name}`, import.meta.url),
    'utf8',
  );

test('matches the committed Blazor fixture wrapper and its snapshot', () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const output = renderBlazor(fixture);

  expect(output.razor).toBe(committed('WarFixture.razor'));
  expect(output.code).toBe(committed('WarFixture.razor.cs'));
  expect(output).toMatchSnapshot();
});
