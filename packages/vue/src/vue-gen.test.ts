// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { analyzeFixture } from '../../../tools/wrapper-gen/fixture-manifest.ts';
import { readElements } from '../../../tools/wrapper-gen/model.ts';
import { vueOutput } from '../../../tools/wrapper-gen/output.ts';

test('matches the committed Vue fixture wrapper and its snapshot', async () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const code = await vueOutput(fixture);

  expect(code).toBe(
    readFileSync(new URL('./generated/WarFixture.ts', import.meta.url), 'utf8'),
  );
  expect(code).toMatchSnapshot();
});

test('only binds the Vue emitter when the custom element declares an event', async () => {
  const [fixture] = readElements(analyzeFixture());
  if (!fixture) throw new Error('Expected the war-fixture declaration');
  const code = await vueOutput({ ...fixture, events: [] });

  expect(code).toContain('setup(props, { attrs, slots })');
  expect(code).not.toContain('slots, emit');
});

test('binds the value key of an object detail in two-way wrappers', () => {
  const read = (path: string) =>
    readFileSync(new URL(path, import.meta.url), 'utf8');

  expect(read('./generated/WarCodeEditor.ts')).toContain(
    "emit('update:modelValue', event.detail.value)",
  );
  expect(read('../../angular/src/generated/WarCodeEditor.ts')).toContain(
    '.detail.value;',
  );
  expect(
    read('../../../dotnet/src/WarUI.Blazor/Generated/WarCodeEditor.razor.cs'),
  ).toContain('detail.GetProperty("value").GetString()');

  // The mind map's detail is the value itself, so no key is read.
  expect(read('./generated/WarMindMap.ts')).toContain(
    "emit('update:modelValue', event.detail);",
  );
  expect(read('../../angular/src/generated/WarMindMap.ts')).toContain(
    'CustomEvent<WarMindMapTopic>).detail;',
  );
  expect(
    read('../../../dotnet/src/WarUI.Blazor/Generated/WarMindMap.razor.cs'),
  ).toContain('Value = detail.Clone();');
});
