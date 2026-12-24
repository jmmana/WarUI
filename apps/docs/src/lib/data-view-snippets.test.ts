// @vitest-environment node
/**
 * The framework sources of DATA-A14-F02, written out. This test keeps the files
 * equal to the generator; the compile and run tests use the files.
 * Write them again with `UPDATE_SNIPPETS=1`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getPlaygroundSource } from './data-view-source.js';
import { SNIPPET_FILES, SNIPPET_VALUES } from './data-view-snippet-files.js';

describe('data-view framework sources', () => {
  it.each(SNIPPET_FILES)('keeps the $frame file equal', ({ frame, path }) => {
    const code = getPlaygroundSource(frame, SNIPPET_VALUES);
    const file = new URL(path, import.meta.url);
    if (process.env['UPDATE_SNIPPETS']) writeFileSync(file, code);
    expect(readFileSync(file, 'utf8')).toBe(code);
  });
});
