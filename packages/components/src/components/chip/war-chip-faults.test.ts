import { afterEach, expect, test } from 'vitest';
import { WarChip } from './war-chip.js';

const wait = (): Promise<void> => new Promise((done) => setTimeout(done, 20));

async function add(): Promise<WarChip> {
  const chip = new WarChip();
  chip.setAttribute('label', 'Orders');
  chip.setAttribute('count', '24');
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

afterEach(() => document.body.replaceChildren());

test.each(['formatter', 'labelFormatter'] as const)(
  'a %s that always throws does not render the chip forever',
  async (source) => {
    for (const vary of [false, true]) {
      const chip = await add();
      let calls = 0;
      chip[source] = () => {
        // Without the limit a regression would hang the run.
        if (++calls === 50) chip[source] = undefined;
        throw new Error(vary ? `boom ${calls}` : 'boom');
      };
      await wait();
      expect(calls).toBeLessThan(5);
      expect(chip.health).toBe('error');
      expect(chip.errorState?.source).toBe(source);
      chip.remove();
    }
  },
);

test('retry asks the throwing formatter once more and then stops', async () => {
  const chip = await add();
  let calls = 0;
  chip.formatter = () => {
    if (++calls === 50) chip.formatter = undefined;
    throw new Error('boom');
  };
  await wait();
  const before = calls;
  expect(chip.retry()).toBe(true);
  await wait();
  expect(calls - before).toBeLessThan(5);
  expect(chip.errorState?.source).toBe('formatter');
});
