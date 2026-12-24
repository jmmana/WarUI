// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { enter, type CurrencyExample } from './currency-input-demo.js';
// The examples import these on demand. Load them here, while the file is
// collected: a cold import takes many seconds on a busy machine and used to run
// inside the first test and inside the 2 s poll of the React and Vue examples.
import '@warlockcode/warui';
import '@warlockcode/warui-react';
import '@warlockcode/warui-vue';
import 'react';
import 'react-dom/client';
import 'vue';

const modules = import.meta.glob<{ default: CurrencyExample }>(
  // The Angular wrapper needs its ng-packagr build; the docs build covers it.
  [
    '../examples/currency-input/*.ts',
    '!../examples/currency-input/CURR-A10-F03.ts',
    // Blazor samples run in the dotnet and e2e suites.
    '!../examples/currency-input/CURR-A10-F05.ts',
    // Measured by the docs build, see bundle-size-example.
    '!../examples/currency-input/CURR-A10-F11.ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('currency input live examples', () => {
  it.each(Object.values(modules).map((m) => [m.default.featureId, m.default]))(
    '%s behaves as it says',
    async (_, example) => {
      const target = document.createElement('div');
      document.body.append(target);
      const values = Object.fromEntries(
        example.controls.map((c) => [c.name, c.default]),
      );
      await example.render(target, values);
      const library = await import('@warlockcode/warui');
      const fields = [
        ...target.querySelectorAll<
          InstanceType<typeof library.WarCurrencyInput>
        >('war-currency-input'),
      ];
      const { type, run, expect: wanted } = example.demo.check;
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        for (const field of fields) await field.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 5));
      };
      if (type !== undefined) await enter(fields[0]!, type);
      await settle();
      const result = await run?.(fields, library);
      await settle();
      const seen = [
        typeof result === 'string' ? result : '',
        target.querySelector('output')?.textContent ?? '',
      ].join('\n');
      expect(seen).toMatch(wanted);
    },
  );
});
