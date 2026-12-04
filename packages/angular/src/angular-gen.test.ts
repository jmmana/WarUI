// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { analyzeFixture } from '../../../tools/wrapper-gen/fixture-manifest.ts';
import { readElements } from '../../../tools/wrapper-gen/model.ts';
import { angularOutput } from '../../../tools/wrapper-gen/output.ts';

test('matches the committed Angular fixture wrapper and its snapshot', async () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const code = await angularOutput(fixture);

  expect(code).toBe(
    readFileSync(new URL('./generated/WarFixture.ts', import.meta.url), 'utf8'),
  );
  expect(code).toMatchSnapshot();
});

test('imports Avatar event types without emitting an empty import', async () => {
  const avatar = {
    name: 'WarAvatar',
    tag: 'war-avatar',
    formAssociated: false,
    slots: [],
    properties: [{ name: 'members', type: 'WarAvatarMember[]' }],
    events: [{ name: 'war-click', callback: 'onClick', type: 'WarAvatarClickDetail' }],
  };
  const code = await angularOutput(avatar);

  expect(code).toContain(
    "import type { WarAvatarClickDetail, WarAvatarMember } from '@warlockcode/warui';",
  );
  expect(code).not.toContain('import type {  }');
});
