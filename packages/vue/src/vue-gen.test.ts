// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { analyzeFixture } from '../../../tools/wrapper-gen/fixture-manifest.ts';
import { readElements } from '../../../tools/wrapper-gen/model.ts';
import { vueOutput } from '../../../tools/wrapper-gen/output.ts';

test('matches the committed Vue fixture wrapper and its snapshot', async () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const code = await vueOutput(fixture);

  expect(code).toBe(
    readFileSync(new URL('./generated/WarFixture.ts', import.meta.url), 'utf8'),
  );
  expect(code).toMatchSnapshot();
});
