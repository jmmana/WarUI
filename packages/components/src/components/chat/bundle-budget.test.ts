import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { build } from 'vite';
import { warChatBundleBudgets } from './bundle-budgets.js';
import { describe, expect, test } from 'vitest';

/**
 * CHAT-A13-F07: each element is its own entry point and has a size budget.
 * Sizes are measured here from the source with a real minified build (lit included);
 * the docs table is generated from these numbers by `pnpm --filter docs build`, never typed by hand.
 */
const files: Record<string, string> = {
  'war-chat-typing-indicator': './war-chat-typing-indicator.ts',
  'war-chat-steps': './war-chat-steps.ts',
  'war-chat-code-block': './war-chat-code-block.ts',
  'war-chat-markdown': './war-chat-markdown.ts',
  'war-chat-composer': './war-chat-composer.ts',
  'war-chat': './war-chat.ts',
};

async function bundle(file: string): Promise<string> {
  const entry = resolve(import.meta.dirname, file);
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    resolve: {
      alias: {
        '@warlockcode/warui-core': resolve(
          import.meta.dirname,
          '../../../../core/src/index.ts',
        ),
        '@warlockcode/warui-themes': resolve(
          import.meta.dirname,
          '../../../../themes/src/index.ts',
        ),
      },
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
      process.stdout.write(`[chat-bundle] ${name}: ${kb.toFixed(1)} KB gzip\n`);
      expect(kb).toBeLessThan(gzipKb);
      for (const text of mustNotContain) expect(code, text).not.toContain(text);
    }, 60_000);
  }
});
