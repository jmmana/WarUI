// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { analyzeFixture } from '../../../tools/wrapper-gen/fixture-manifest.ts';
import { readElements } from '../../../tools/wrapper-gen/model.ts';
import { reactOutput } from '../../../tools/wrapper-gen/output.ts';

test('reads form properties, custom events and slots from the fixture manifest', () => {
  expect(readElements(analyzeFixture())).toMatchObject([
    {
      tag: 'war-fixture',
      formAssociated: true,
      slots: ['', 'extra'],
      properties: [
        { name: 'label', type: 'string' },
        { name: 'active', type: 'boolean' },
        { name: 'settings', type: 'Record<string, unknown>' },
        { name: 'value', type: 'string' },
      ],
      events: [{ name: 'war-change', callback: 'onChange' }],
    },
  ]);
});

test('matches the committed React fixture and its snapshot', async () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const code = await reactOutput(fixture);

  expect(code).toBe(
    readFileSync(
      new URL('./generated/WarFixture.tsx', import.meta.url),
      'utf8',
    ),
  );
  expect(code).toMatchSnapshot();
});

test('AVAT-A08-F02 generates the typed WarAvatar React wrapper', () => {
  const code = readFileSync(new URL('./generated/WarAvatar.tsx', import.meta.url), 'utf8');
  expect(code).toContain('forwardRef');
  expect(code).toContain('WarAvatarClickDetail');
  expect(code).toContain("from '@warlockcode/warui'");
});
