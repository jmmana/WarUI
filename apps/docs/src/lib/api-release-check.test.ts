// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import {
  findLastStable,
  getBump,
  GUARDED,
} from '../../../../scripts/api-surface/release-check.mjs';

it.each([
  ['2.0.0', '2.0.1', 'patch'],
  ['2.0.3', '2.1.0', 'minor'],
  ['2.1.0', '3.0.0', 'major'],
  ['2.0.0', '2.1.0-rc.2', 'minor'],
  ['2.0.0', '2.0.1-beta.1', 'patch'],
  ['2.9.0', '2.10.0', 'minor'],
])('from %s to %s is %s', (last, next, bump) => {
  expect(getBump(last, next)).toBe(bump);
});

it.each([
  ['2.1.0', '2.0.9'],
  ['2.1.0', '2.1.0'],
  ['2.1.0', '2.1.0-rc.3'],
])('refuses %s followed by %s', (last, next) => {
  expect(() => getBump(last, next)).toThrow('does not come after');
});

it('refuses text that is not a version', () => {
  expect(() => getBump('2.0.0', '2.1; echo')).toThrow('Not a version');
});

it('takes the highest stable tag as the base', () => {
  const tags = ['ui-v2.0.0', 'ui-v1.2.0', 'ui-v2.1.0-rc.1', 'ui-v10.0.0', ''];
  expect(findLastStable(tags)).toBe('10.0.0');
  expect(() => findLastStable(['ui-v2.0.0-rc.1'])).toThrow('No stable');
});

it('guards components that exist', () => {
  for (const { component } of GUARDED) {
    const folder = fileURLToPath(
      new URL(
        `../../../../packages/components/src/components/${component}/exports.ts`,
        import.meta.url,
      ),
    );
    expect(existsSync(folder)).toBe(true);
  }
});
