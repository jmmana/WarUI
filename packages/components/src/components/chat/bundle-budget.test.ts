import { warChatBundleBudgets } from './bundle-budgets.js';
import { describe, expect, test } from 'vitest';

/**
 * CHAT-A13-F07: each element is its own entry point and has a size budget.
 * Sizes are measured here from the source with a real minified build (lit included);
 * the docs table is generated from these numbers by `pnpm --filter docs build`, never typed by hand.
 */
// The package has no Node type definitions, so Node modules are loaded dynamically.
interface ZlibLike {
  gzipSync(input: string): { length: number };
}
interface PathLike {
  resolve(...parts: string[]): string;
}
interface BuildOutput {
  output: { code?: string }[];
}
type BuildResult = BuildOutput | BuildOutput[];
interface ViteLike {
  build(config: object): Promise<BuildResult>;
}
const viteSpecifier = 'vite';
const vite = (await import(/* @vite-ignore */ viteSpecifier)) as ViteLike;
const build = (config: object) => vite.build(config);
const zlibSpecifier = 'node:zlib';
const pathSpecifier = 'node:path';
const zlib = (await import(/* @vite-ignore */ zlibSpecifier)) as ZlibLike;
const nodePath = (await import(/* @vite-ignore */ pathSpecifier)) as PathLike;
const gzipSync = (input: string) => zlib.gzipSync(input);
const resolve = (...parts: string[]) => nodePath.resolve(...parts);
const here = (import.meta as unknown as { dirname: string }).dirname;

const files: Record<string, string> = {
  'war-chat-typing-indicator': './war-chat-typing-indicator.ts',
  'war-chat-steps': './war-chat-steps.ts',
  'war-chat-code-block': './war-chat-code-block.ts',
  'war-chat-markdown': './war-chat-markdown.ts',
  'war-chat-composer': './war-chat-composer.ts',
  'war-chat': './war-chat.ts',
};

async function bundle(file: string): Promise<string> {
  const entry = resolve(here, file);
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    resolve: {
      alias: [
        // Subpaths (`@warlockcode/warui-core/i18n/locale`) map to the core sources; the bare name maps to the barrel.
        {
          find: /^@warlockcode\/warui-core\/(.+)$/,
          replacement: `${resolve(here, '../../../../core/src')}/$1`,
        },
        {
          find: /^@warlockcode\/warui-core$/,
          replacement: resolve(here, '../../../../core/src/index.ts'),
        },
        {
          find: /^@warlockcode\/warui-themes$/,
          replacement: resolve(here, '../../../../themes/src/index.ts'),
        },
      ],
    },
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ['es'], fileName: 'out' },
      rollupOptions: { output: { codeSplitting: false } },
    },
  });
  const outputs = Array.isArray(result)
    ? result.flatMap((r) => ('output' in r ? r.output : []))
    : 'output' in result
      ? result.output
      : [];
  return outputs.map((o) => ('code' in o ? o.code : '')).join('\n');
}

describe('CHAT-A13-F07 bundle budget', () => {
  for (const [name, { gzipKb, mustNotContain }] of Object.entries(
    warChatBundleBudgets,
  )) {
    const file = files[name]!;
    test(`${name} stays within ${gzipKb} KB gzip and pulls in only what it needs`, async () => {
      const code = await bundle(file);
      const kb = gzipSync(code).length / 1024;
      console.info(`[chat-bundle] ${name}: ${kb.toFixed(1)} KB gzip`);
      expect(kb).toBeLessThan(gzipKb);
      for (const text of mustNotContain) expect(code, text).not.toContain(text);
    }, 60_000);
  }
});
