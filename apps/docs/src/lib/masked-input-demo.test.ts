// @vitest-environment happy-dom
import { Messages } from '@warlockcode/warui-core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { MaskedExample } from './masked-input-demo.js';

const modules = import.meta.glob<{ default: MaskedExample }>(
  '../examples/masked-input/*.ts',
  { eager: true },
);

// The Spanish texts load with a dynamic import on first use; load them first so the
// example's two-tick settle never races a cold import.
beforeAll(async () => {
  await new Messages().load('es');
});

afterEach(() => document.body.replaceChildren());

describe('masked input live examples', () => {
  it.each(
    Object.values(modules)
      // Server rendering and bundle size examples have their own suites.
      .filter((m) => 'demo' in m.default)
      .map((m) => [m.default.featureId, m.default]),
  )('%s behaves as it says', async (_, example) => {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(
      example.controls.map((c) => [c.name, c.default]),
    );
    await example.render(target, values);
    const library = await import('@warlockcode/warui');
    const fields = [
      ...target.querySelectorAll<InstanceType<typeof library.WarMaskedInput>>(
        'war-masked-input',
      ),
    ];
    const { type, run, expect: wanted } = example.demo.check;
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      for (const field of fields) await field.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 0));
    };
    if (type !== undefined) {
      library.warMaskedInputTestUtils.type(fields[0]!, type);
      await settle();
    }
    const result = await run?.(fields, library);
    await settle();
    const seen = [
      typeof result === 'string' ? result : '',
      target.querySelector('output')?.textContent ?? '',
    ].join('\n');
    expect(seen).toMatch(wanted);
  });
});
