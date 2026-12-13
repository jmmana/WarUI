import { describe, expect, it } from 'vitest';
import { auditGridPackageExports } from './package-exports.js';

describe('package exports audit', () => {
  it('accepts a complete package', () => {
    expect(
      auditGridPackageExports({
        exports: {
          '.': { import: 'a', require: 'b', types: 'c' },
          './styles/core.css': 'd',
        },
        engines: { node: '>=20' },
      }),
    ).toEqual([]);
  });
  it('lists gaps', () => {
    expect(
      auditGridPackageExports({ exports: { '.': { import: 'a' } } }),
    ).toEqual([
      'exports["."].require is missing',
      'exports["."].types is missing',
      'exports["./styles/core.css"] is missing',
      'engines.node is missing',
    ]);
  });
});
