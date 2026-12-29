// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  compareApiSnapshots,
  draftChangelog,
  releaseGuard,
  type ApiEntry,
  type ApiSnapshot,
} from '../../../../scripts/api-surface/compare.mjs';
import { snapshotOfRef } from '../../../../scripts/api-surface/guard.mjs';
import { apiSnapshot } from '../../../../scripts/api-surface/snapshot.mjs';

const create = (entries: Record<string, ApiEntry>): ApiSnapshot => ({
  component: 'x',
  entries,
});
const entry = (patch: Partial<ApiEntry> = {}): ApiEntry => ({
  kind: 'property',
  type: ['string'],
  optional: false,
  direction: 'input',
  ...patch,
});
const classify = (before?: ApiEntry, after?: ApiEntry) =>
  compareApiSnapshots(
    create(before ? { a: before } : {}),
    create(after ? { a: after } : {}),
  ).map((d) => d.severity);

describe('classification', () => {
  it('classifies removals, renames and additions', () => {
    expect(classify(entry(), undefined)).toEqual(['major']);
    expect(classify(undefined, entry())).toEqual(['minor']);
    const renamed = compareApiSnapshots(
      create({ old: entry() }),
      create({ now: entry() }),
    );
    expect(renamed.map((d) => [d.name, d.severity])).toEqual([
      ['old', 'major'],
      ['now', 'minor'],
    ]);
  });

  it('reads widening and narrowing by direction', () => {
    const one = ["'a'"];
    const two = ["'a'", "'b'"];
    const change = (direction: ApiEntry['direction'], from = one, to = two) =>
      classify(
        entry({ direction, type: from }),
        entry({ direction, type: to }),
      );
    expect(change('input')).toEqual(['minor']);
    expect(change('input', two, one)).toEqual(['major']);
    expect(change('output')).toEqual(['major']);
    expect(change('output', two, one)).toEqual(['minor']);
    expect(change('both')).toEqual(['major']);
    expect(change('input', ['number'], ['string'])).toEqual(['major']);
  });

  it('needs a major for a recipe or options member old values lack', () => {
    const owner = entry({ kind: 'type', type: ['object'] });
    const member = entry({ kind: 'member' });
    const add = (next: ApiEntry) =>
      compareApiSnapshots(
        create({ 'recipe:R': owner }),
        create({ 'recipe:R': owner, 'recipe:R.gamma': next }),
      )[0]?.severity;
    expect(add(member)).toBe('major');
    expect(add({ ...member, optional: true })).toBe('minor');
  });

  it('classifies parameters', () => {
    const method = (...optional: boolean[]) =>
      entry({
        kind: 'method',
        parameters: optional.map((o) => ({ type: ['number'], optional: o })),
      });
    expect(classify(method(), method(true))).toEqual(['minor']);
    expect(classify(method(), method(false))).toEqual(['major']);
    expect(classify(method(true), method())).toEqual(['major']);
    expect(classify(method(true), method(false))).toEqual(['major']);
  });

  it('flags a changed default for review without raising the bump', () => {
    const result = releaseGuard(
      create({ a: entry({ default: '1' }) }),
      create({ a: entry({ default: '2' }) }),
      'patch',
    );
    expect(result.isAllowed).toBe(true);
    expect(result.differences[0]?.needsReview).toBe(true);
  });

  it('guards the bump and drafts the changelog', () => {
    const result = releaseGuard(create({ a: entry() }), create({}), 'minor');
    expect(result).toMatchObject({
      isAllowed: false,
      requiredBump: 'major',
      offending: [{ name: 'a' }],
    });
    expect(draftChangelog(result, 'pkg')).toContain("'pkg': major");
    expect(draftChangelog(result, 'pkg')).toContain('- `a`: removed');
    expect(() =>
      releaseGuard(create({}), create({}), 'huge' as never),
    ).toThrow();
  });
});

const COMPONENT = `
/** Payload. */
export interface Saved { id: string; tags?: { name: string }[] }
export type Code = 'x' | 'y';
export interface FailDetail { code: Code }
/** @experimental */
export interface Draft { a: string }
export class Page { open(name?: string): boolean { return !!name; } private hide() {} }
/**
 * @element war-thing
 * @fires {CustomEvent<FailDetail>} war-fail - Failed.
 * @fires {CustomEvent<FailDetail>} war-soon - Experimental: may change.
 */
export class Thing {
  size = 2;
  declare mode: 'a' | 'b';
  /** @experimental */
  trial = true;
  protected inner = 1;
  constructor() { this.mode = 'a'; }
  get count(): number { return 0; }
  save(): Saved { return { id: '' }; }
  updated(): void {}
}
`;

describe('snapshot of any component', () => {
  let root = '';
  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'api-fixture-'));
    const folder = join(root, 'packages/components/src/components/thing');
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'exports.ts'), COMPONENT);
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('lists public members, events, page objects and recipes', () => {
    const { entries } = apiSnapshot({
      root,
      component: 'thing',
      recipes: ['Saved'],
    });
    expect(Object.keys(entries)).toEqual([
      'event:war-thing.war-fail',
      'method:Page.open',
      'method:war-thing.save',
      'property:war-thing.count',
      'property:war-thing.mode',
      'property:war-thing.size',
      'recipe:Saved',
      'recipe:Saved.id',
      'recipe:Saved.tags',
      'recipe:Saved.tags.name',
      'type:Code',
      'type:FailDetail',
      'type:FailDetail.code',
    ]);
    expect(entries['property:war-thing.mode']).toMatchObject({
      type: ["'a'", "'b'"],
      default: "'a'",
    });
    expect(entries['property:war-thing.count']?.direction).toBe('output');
    expect(entries['type:Code']?.direction).toBe('output');
  });
});

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const image = { component: 'image-editor', recipes: ['WarImageEditorState'] };

it('reads the image editor, from the files and from a git ref', () => {
  const now = apiSnapshot({ ...image, root });
  expect(now.entries['method:war-image-editor.export']).toBeDefined();
  expect(now.entries['event:war-image-editor.war-load']).toBeDefined();
  expect(now.entries['recipe:WarImageEditorState.crop.width']).toBeDefined();
  const released = snapshotOfRef('HEAD', image);
  expect(released.entries['method:war-image-editor.export']).toBeDefined();
}, 60_000);
