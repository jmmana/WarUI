// @vitest-environment node

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { submitValueTags } from '../../../tools/wrapper-gen/value-bindings.js';

const root = new URL('../../../', import.meta.url);
const pascal = (tag: string) =>
  tag.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase());

/** How each framework declares a value binding, and what feeds it. */
const bindings = [
  {
    folder: 'dotnet/src/WarUI.Blazor/Generated',
    suffix: '.razor.cs',
    declares: /EventCallback<[^>]+> ValueChanged \{/,
    feeds: /ValueChanged\.InvokeAsync\(/,
  },
  {
    folder: 'packages/angular/src/generated',
    suffix: '.ts',
    declares: /implements ControlValueAccessor/,
    feeds: /this\.onChange\(/,
  },
  {
    folder: 'packages/vue/src/generated',
    suffix: '.ts',
    declares: /'update:modelValue': \(/,
    feeds: /emit\(\s*'update:modelValue'/,
  },
];

test.each(bindings)(
  '$folder: every value binding is fed by an event',
  (entry) => {
    const folder = new URL(`${entry.folder}/`, root);
    const submitOnly = new Set([...submitValueTags].map(pascal));
    const declared = readdirSync(folder)
      .filter((file) => file.endsWith(entry.suffix))
      .filter((file) =>
        entry.declares.test(readFileSync(new URL(file, folder), 'utf8')),
      );
    const unfed = declared
      .filter(
        (file) =>
          !entry.feeds.test(readFileSync(new URL(file, folder), 'utf8')),
      )
      .map((file) => file.slice(0, -entry.suffix.length))
      .filter((name) => !submitOnly.has(name));

    expect(declared.length).toBeGreaterThan(5);
    expect(unfed).toEqual([]);
  },
);

test('every submit-value-only element still has a wrapper', () => {
  for (const tag of submitValueTags)
    expect(
      existsSync(
        new URL(`packages/react/src/generated/${pascal(tag)}.tsx`, root),
      ),
    ).toBe(true);
});
