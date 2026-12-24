import { afterEach, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  return {
    setFormValue: () => undefined,
    setValidity: () => undefined,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    checkValidity: () => true,
    reportValidity: () => true,
  } as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

const press = (target: Element, name: string) =>
  [...target.querySelectorAll<HTMLElement>('war-button')]
    .find((b) => b.textContent.trim() === name)!
    .click();

test('DATE-A16-F25: rewrite, suppress and the external announcer are shown in the example', async () => {
  const { el, target } = await open('DATE-A16-F25');
  const region = () =>
    el.shadowRoot!.querySelector('[part=live]')?.textContent.trim();
  const say = async (expected: string | undefined) => {
    press(target, 'sendAnnouncement()');
    await vi.waitFor(() => expect(region()).toBe(expected));
  };
  await say('Five nights selected');
  press(target, 'rewrite');
  await say('Calendar: Five nights selected');
  press(target, 'suppress');
  await say('');
  press(target, 'passthrough');
  press(target, 'external announcer');
  await say(undefined);
  await vi.waitFor(() =>
    expect(target.textContent).toContain('app announcer: Five nights selected'),
  );
});
