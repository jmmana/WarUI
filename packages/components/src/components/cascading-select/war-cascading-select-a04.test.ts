import { afterEach, expect, test } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectMake as make,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

const med = ['co', 'ant', 'med'];
const text = (el: Element) =>
  cascadingSelectPart(el, '.value')!.textContent?.trim();

test('CASC-A04-F01 shows the whole path with a configurable separator', async () => {
  const el = await make({ value: med });
  expect(text(el)).toBe('Colombia / Antioquia / Medellín');
  el.separator = '>';
  await el.updateComplete;
  expect(text(el)).toBe('Colombia > Antioquia > Medellín');
  el.showPath = false;
  await el.updateComplete;
  expect(text(el)).toBe('Medellín');
});

test('CASC-A04-F02 leaf-only display keeps the value unchanged', async () => {
  const el = await make({ value: med, displayMode: 'leaf' });
  expect(text(el)).toBe('Medellín');
  expect(el.value).toEqual(med);
});

test('CASC-A04-F03 a custom renderer draws the field text', async () => {
  const el = await make({
    value: med,
    displayRender: (labels: string[]) => `${labels.length} levels`,
  });
  expect(text(el)).toBe('3 levels');
});

test('CASC-A04-F04 multiple values show removable tags', async () => {
  const el = await make({ multiple: true, value: [med, ['mx', 'jal', 'gdl']] });
  const tags = cascadingSelectAll(el, '.tag');
  expect(tags).toHaveLength(2);
  tags[1]!.querySelector('button')!.click();
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.tag')).toHaveLength(1);
  el.tagMode = 'leaf';
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.tag')[0]!.textContent).toContain('Medellín');
});

test('CASC-A04-F05 overflow collapses into a count', async () => {
  const el = await make({
    multiple: true,
    maxTagCount: 1,
    value: [med, ['co', 'ant', 'env'], ['mx', 'jal', 'gdl']],
  });
  expect(cascadingSelectAll(el, '.tag')).toHaveLength(2);
  expect(cascadingSelectPart(el, '.overflow')!.textContent).toBe('+2');
});

test('CASC-A04-F06 the placeholder is not a value and is customisable', async () => {
  const el = await make({ placeholder: 'Choose' });
  expect(cascadingSelectPart(el, '.placeholder')!.textContent).toBe('Choose');
  expect(el.value).toBeUndefined();
  el.setValue(med);
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.placeholder')).toBeNull();
  const fallback = await make({});
  expect(cascadingSelectPart(fallback, '.placeholder')!.textContent).toBe(
    'Select',
  );
});

test('CASC-A04-F07 truncation exposes the full text and line clamps', async () => {
  const el = await make({ value: med, truncate: true });
  expect(cascadingSelectPart(el, '.value')!.title).toBe(
    'Colombia / Antioquia / Medellín',
  );
  el.maxLines = 2;
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.value')!.classList.contains('clamp')).toBe(
    true,
  );
  el.wrap = true;
  await el.updateComplete;
  expect(el.hasAttribute('wrap')).toBe(true);
});

test('CASC-A04-F08 formats levels and the whole path', async () => {
  const el = await make({
    value: med,
    levelFormat: (l: string, i: number) => `${i + 1}.${l}`,
    formatPath: (labels: string[]) => labels.join(' | '),
  });
  expect(text(el)).toBe('1.Colombia | 2.Antioquia | 3.Medellín');
});

test('CASC-A04-F09 offers prefix and suffix slots and an arrow part', async () => {
  const el = await make({});
  expect(cascadingSelectPart(el, 'slot[name="prefix"]')).toBeTruthy();
  expect(cascadingSelectPart(el, 'slot[name="suffix"]')).toBeTruthy();
  expect(cascadingSelectPart(el, '[part="arrow"]')).toBeTruthy();
  const icon = await make({ value: ['x'] }, [
    { value: 'x', label: 'Pinned', icon: '*' },
  ]);
  expect(
    cascadingSelectPart(icon, '.value [aria-hidden]')!.textContent,
  ).toContain('*');
});

test('CASC-A04-F10 reflects size, variant and block', async () => {
  const el = await make({ size: 'lg', variant: 'filled', block: true });
  expect(el.getAttribute('size')).toBe('lg');
  expect(el.getAttribute('variant')).toBe('filled');
  expect(el.hasAttribute('block')).toBe(true);
});

test('CASC-A04-F11 shows status and its message linked to the field', async () => {
  const el = await make({ status: 'error', statusMessage: 'Pick one' });
  const field = cascadingSelectPart(el, '.field')!;
  expect(cascadingSelectPart(el, '.status')!.textContent?.trim()).toBe(
    'Pick one',
  );
  expect(field.getAttribute('aria-describedby')).toBe(
    cascadingSelectPart(el, '.status')!.id,
  );
  expect(field.getAttribute('aria-invalid')).toBe('true');
});

test('CASC-A04-F12 read-only blocks opening but not focus, disabled blocks both, at run time', async () => {
  const el = await make({ readOnly: true });
  cascadingSelectPart(el, '.field')!.click();
  await el.updateComplete;
  expect(el.open).toBe(false);
  expect(cascadingSelectPart(el, '.field')!.getAttribute('tabindex')).toBe('0');
  el.readOnly = false;
  cascadingSelectPart(el, '.field')!.click();
  await el.updateComplete;
  expect(el.open).toBe(true);
  el.disabled = true;
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.field')!.getAttribute('tabindex')).toBe(
    '-1',
  );
});
