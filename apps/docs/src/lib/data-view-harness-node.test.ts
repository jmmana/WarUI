// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

describe('data-view test harness with node:test', () => {
  // Needs the built package, as the unit job of CI has it.
  it('passes under the test runner of Node', () => {
    const script = fileURLToPath(
      new URL('./data-view-harness-node.mjs', import.meta.url),
    );
    const report = execFileSync(
      process.execPath,
      ['--test', '--test-reporter=tap', script],
      { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } },
    );
    expect(report).toContain('# pass 1');
    expect(report).toContain('# fail 0');
  }, 60_000);
});
