import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as barrel from './root-barrel.mjs';

const ROOT = "'@warlockcode/warui-core'";

describe('core root barrel check', () => {
  it('flags statements that load the root barrel', () => {
    for (const code of [
      `import { Messages } from ${ROOT};`,
      `import { Messages, type MessageValues } from ${ROOT};`,
      `import {\n  formatMessage,\n} from ${ROOT};`,
      `export { Messages } from ${ROOT};`,
      `export * from ${ROOT};`,
      `import ${ROOT};`,
      `const core = await import(${ROOT});`,
    ])
      expect(barrel.findRootBarrelStatements(code), code).toHaveLength(1);
  });

  it('allows types and narrow subpaths', () => {
    for (const code of [
      `import type { Message } from ${ROOT};`,
      `export type { Message } from ${ROOT};`,
      `import type * as core from ${ROOT};`,
      `let value: import(${ROOT}).Message;`,
      `import { Messages } from '@warlockcode/warui-core/i18n/catalog';`,
      `import './x.js';\nimport type { Message } from ${ROOT};`,
    ])
      expect(barrel.findRootBarrelStatements(code), code).toEqual([]);
  });

  it('finds no root barrel import in the components', () => {
    expect(barrel.findRootBarrelImports()).toEqual([]);
  });
});
