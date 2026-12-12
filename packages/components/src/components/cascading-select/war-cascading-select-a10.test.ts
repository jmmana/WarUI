import { afterEach, expect, test } from 'vitest';
import reactSource from '../../../../react/src/generated/WarCascadingSelect.tsx?raw';
import angularSource from '../../../../angular/src/generated/WarCascadingSelect.ts?raw';
import vueSource from '../../../../vue/src/generated/WarCascadingSelect.ts?raw';
import blazorSource from '../../../../../dotnet/src/WarUI.Blazor/Generated/WarCascadingSelect.razor.cs?raw';
import packageSource from '../../../package.json?raw';
import barrelSource from '../../components.generated.ts?raw';
import * as barrel from './exports.js';
import {
  cascadingSelectFormAdapter,
  cascadingSelectStaticText,
} from './cascading-integration.js';
import {
  cascadingSelectClick,
  cascadingSelectMake as make,
  cascadingSelectPart,
  geo,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('CASC-A10-F01 works as plain markup with data and standard DOM events', async () => {
  const el = document.createElement('war-cascading-select');
  el.setAttribute('placeholder', 'Pick');
  el.options = geo;
  const seen: string[] = [];
  el.addEventListener('war-change', () => seen.push('change'));
  document.body.append(el);
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.placeholder')!.textContent).toBe('Pick');
  el.show();
  await el.updateComplete;
  await cascadingSelectClick(el, 'México');
  await cascadingSelectClick(el, 'Jalisco');
  await cascadingSelectClick(el, 'Guadalajara');
  expect(seen).toEqual(['change']);
});

test('CASC-A10-F02 the React wrapper is generated for the tag', () => {
  const source = reactSource;
  expect(source).toContain('war-cascading-select');
  expect(source).toContain('WarCascadingSelect');
});

test('CASC-A10-F03 the Angular component is generated for the tag', () => {
  const source = angularSource;
  expect(source).toContain("selector: 'war-cascading-select-angular'");
});

test('CASC-A10-F04 the Vue wrapper is generated for the tag', () => {
  expect(vueSource).toContain('war-cascading-select');
});

test('CASC-A10-F05 the Blazor component is generated with a bindable value', () => {
  const source = blazorSource;
  expect(source).toContain('WarCascadingSelect');
  expect(source).toContain('Value');
});

test('CASC-A10-F06 exports the typed API', () => {
  for (const name of [
    'WarCascadingSelect',
    'cascadingSelectBuildTree',
    'cascadingSelectFormAdapter',
    'cascadingSelectStaticText',
  ])
    expect(name in barrel, name).toBe(true);
  const node: barrel.CascadingNode | undefined =
    barrel.cascadingSelectBuildTree(geo).roots[0];
  expect(node?.label).toBe('Colombia');
});

test('CASC-A10-F07 events map to wrapper callbacks in every framework', () => {
  expect(reactSource).toContain('war-change');
  expect(angularSource).toContain('war-change');
  expect(vueSource).toContain('war-change');
});

test('CASC-A10-F08 a form adapter reports value, touched, dirty and reset', async () => {
  const el = await make({ defaultValue: ['mx', 'jal', 'gdl'] });
  const adapter = cascadingSelectFormAdapter<unknown>(el);
  const seen: unknown[] = [];
  const stop = adapter.onChange((v) => seen.push(v));
  adapter.setValue(['co', 'cun', 'bog']);
  expect(adapter.dirty).toBe(true);
  el.dispatchEvent(new Event('focusout'));
  expect(adapter.touched).toBe(true);
  adapter.reset();
  expect(adapter.getValue()).toEqual(['mx', 'jal', 'gdl']);
  stop();
  expect(adapter.dirty).toBe(false);
});

test('CASC-A10-F09 renders static text for server rendering', () => {
  expect(cascadingSelectStaticText(geo, ['co', 'ant', 'med'])).toBe(
    'Colombia / Antioquia / Medellín',
  );
  expect(cascadingSelectStaticText(geo, null, { placeholder: 'Pick' })).toBe(
    'Pick',
  );
});

test('CASC-A10-F10 templates and slots are available', async () => {
  const el = await make({
    optionTemplate: (n: { label: string }) => `* ${n.label}`,
    open: true,
  });
  expect(cascadingSelectPart(el, '.option .label')!.textContent?.trim()).toBe(
    '* Colombia',
  );
  expect(cascadingSelectPart(el, 'slot[name="prefix"]')).toBeTruthy();
});

test('CASC-A10-F11 supports controlled and uncontrolled state', async () => {
  const free = await make({ open: true });
  await cascadingSelectClick(free, 'México');
  await cascadingSelectClick(free, 'Jalisco');
  await cascadingSelectClick(free, 'Guadalajara');
  expect(free.value).toEqual(['mx', 'jal', 'gdl']);
  const held = await make({
    open: true,
    controlled: true,
    value: ['co', 'cun', 'bog'],
  });
  await cascadingSelectClick(held, 'México');
  await cascadingSelectClick(held, 'Jalisco');
  await cascadingSelectClick(held, 'Guadalajara');
  expect(held.value).toEqual(['co', 'cun', 'bog']);
});

test('CASC-A10-F12 packages as a tree-shakeable entry', () => {
  const pkg = JSON.parse(packageSource) as {
    sideEffects?: unknown;
  };
  expect(pkg.sideEffects).toBeDefined();
  expect(barrelSource).toContain('cascading-select/exports.js');
});
