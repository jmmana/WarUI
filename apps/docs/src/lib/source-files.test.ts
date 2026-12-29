import { describe, expect, it } from 'vitest';
import {
  normalizeSources,
  readScript,
  type SourceFile,
} from './source-files.js';

const strings = {
  html: '<war-x></war-x>',
  react: 'const a = 1;',
  angular: 'class A {}',
  vue: '<template />',
  blazor: '',
};
const style: SourceFile = { name: 'styles.css', lang: 'css', code: 'a {}' };

describe('normalizeSources', () => {
  it('names the one file of a string and hides an empty framework', () => {
    const files = normalizeSources({ sources: strings });
    expect(files.html.map((file) => file.name)).toEqual(['index.html']);
    expect(files.react[0]).toEqual({
      name: 'App.tsx',
      lang: 'tsx',
      code: 'const a = 1;',
    });
    expect(files.angular[0]?.name).toBe('app.component.ts');
    expect(files.vue[0]?.name).toBe('App.vue');
    expect(files.blazor).toEqual([]);
  });

  it('keeps a list and puts the shared files after it', () => {
    const files = normalizeSources({
      sources: {
        ...strings,
        react: [{ name: 'src/App.tsx', lang: 'tsx', code: 'x' }],
      },
      sharedSources: [style],
    });
    expect(files.react.map((file) => file.name)).toEqual([
      'src/App.tsx',
      'styles.css',
    ]);
    expect(files.vue.map((file) => file.name)).toEqual([
      'App.vue',
      'styles.css',
    ]);
  });

  it.each([
    [[style, style], 'duplicated file name "styles.css"'],
    [[{ ...style, name: '../x.css' }], 'invalid file name "../x.css"'],
    [
      [{ ...style, name: 'file1.css' }],
      'file name "file1.css" says nothing about the file',
    ],
    [[{ ...style, lang: 'go' as 'css' }], 'unknown lang "go"'],
  ])('stops on a bad list and names the module', (react, message) => {
    expect(() =>
      normalizeSources({ sources: { ...strings, react } }, 'grid/A.ts'),
    ).toThrow(`grid/A.ts (react): ${message}`);
  });
});

describe('readScript', () => {
  it('takes a string as it is and the script of a list', () => {
    expect(readScript('a')).toBe('a');
    expect(
      readScript([
        { name: 'index.html', lang: 'html', code: '<p>' },
        { name: 'main.ts', lang: 'ts', code: 'b' },
      ]),
    ).toBe('b');
  });
});
