/** Guesses taken back, and what a reader hears (FORM-A12 F18, F25). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import type { WarFormSubmitHandler, WarFormValues } from './form-types.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <button type="submit">Send</button></form>`;

/** A send the test ends. */
function createSends() {
  const ends: ((isOk: boolean) => void)[] = [];
  const onSubmit: WarFormSubmitHandler = () =>
    new Promise<void>((resolve, reject) =>
      ends.push((isOk) => (isOk ? resolve() : reject(new Error('no')))),
    );
  return { ends, onSubmit };
}

/** A page value that the guesses change, and what happened to it. */
function createPage() {
  const page = { name: 'old', log: [] as string[] };
  const onOptimistic = (values: WarFormValues) => {
    const before = page.name;
    page.name = String(values.name);
    page.log.push(`do ${page.name}`);
    return () => {
      page.log.push(`undo ${String(values.name)}`);
      page.name = before;
    };
  };
  return { page, onOptimistic };
}

const create = (props: Partial<WarForm>) =>
  createMounted({ afterSuccess: 'keep', ...props }, MARKUP);

/** The texts of the live regions, each as it was said. */
function createListener() {
  const said: [string, string][] = [];
  const observer = new MutationObserver((records) => {
    for (const { target } of records) {
      const region = (
        target instanceof Element ? target : target.parentElement!
      ).closest('[aria-live]');
      const text = region?.textContent;
      if (text) said.push([region.getAttribute('aria-live')!, text]);
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  return said;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('onOptimistic', () => {
  it('runs before the handler and keeps the guess on success', async () => {
    const { page, onOptimistic } = createPage();
    const onRollback = vi.fn();
    const { ends, onSubmit } = createSends();
    const element = await create({ onSubmit, onOptimistic, onRollback });
    const sent = element.submit();
    await updateSettled();
    expect(page.name).toBe('Ana');
    expect(element.isOptimistic).toBe(true);
    expect(element.formState.isOptimistic).toBe(true);
    expect(element.optimisticValues).toMatchObject({ name: 'Ana' });
    ends[0]!(true);
    await sent;
    expect(element.isOptimistic).toBe(false);
    expect(page.log).toEqual(['do Ana']);
    expect(onRollback).not.toHaveBeenCalled();
  });

  it.each(['error', 'abort', 'unmount'])(
    'takes it back once on %s',
    async (way) => {
      const { page, onOptimistic } = createPage();
      const onRollback = vi.fn();
      const { ends, onSubmit } = createSends();
      const element = await create({ onSubmit, onOptimistic, onRollback });
      void element.submit();
      await updateSettled();
      if (way === 'error') ends[0]!(false);
      else if (way === 'abort') element.abortSubmit!();
      else element.remove();
      await updateSettled();
      expect(page).toEqual({ name: 'old', log: ['do Ana', 'undo Ana'] });
      expect(onRollback).toHaveBeenCalledTimes(1);
    },
  );

  it.each([true, false])(
    'undoes overlapping sends newest first (second ok: %s)',
    async (isSecondOk) => {
      const { page, onOptimistic } = createPage();
      const { ends, onSubmit } = createSends();
      const element = await create({
        onSubmit,
        onOptimistic,
        duplicateSubmitStrategy: 'allow',
      });
      void element.submit();
      await updateSettled();
      await setTyped('[name="name"]', 'Eva');
      void element.submit();
      await updateSettled();
      ends[0]!(false);
      await updateSettled();
      expect(page.log.slice(2)).toEqual(['undo Eva', 'undo Ana', 'do Eva']);
      ends[1]!(isSecondOk);
      await updateSettled();
      expect(page.name).toBe(isSecondOk ? 'Eva' : 'old');
      expect(element.isOptimistic).toBe(false);
    },
  );

  it('goes on when the rollback throws', async () => {
    const { ends, onSubmit } = createSends();
    const onRollback = vi.fn();
    const element = await create({
      onSubmit,
      onRollback,
      onOptimistic: () => () => {
        throw new Error('broken');
      },
    });
    const sent = element.submit();
    await updateSettled();
    ends[0]!(false);
    expect(await sent).toBe(false);
    expect(element.formState.submitStatus).toBe('error');
    expect(onRollback).toHaveBeenCalled();
  });
});

describe('announcements of a send', () => {
  const run = async (props: Partial<WarForm>, wait: number, isOk: boolean) => {
    const { ends, onSubmit } = createSends();
    await create({ onSubmit, ...props });
    const said = createListener();
    vi.useFakeTimers();
    document.querySelector('form')!.requestSubmit();
    await vi.advanceTimersByTimeAsync(wait);
    ends[0]!(isOk);
    await vi.advanceTimersByTimeAsync(1000);
    return [...new Set(said.map(([tone, text]) => `${tone}: ${text}`))];
  };

  it('says it is on its way and then saved, politely', async () => {
    expect(await run({}, 500, true)).toEqual([
      'polite: Saving…',
      'polite: Changes saved.',
    ]);
  });

  it('says only saved when it ends at once, in the page words', async () => {
    const announcementMessages = { saved: 'Done!' };
    expect(await run({ announcementMessages }, 10, true)).toEqual([
      'polite: Done!',
    ]);
  });

  it('says a failure once, assertively', async () => {
    const said = await run({}, 10, false);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^assertive: /);
  });

  it('is quiet with announceSubmit false', async () => {
    expect(await run({ announceSubmit: false }, 500, true)).toEqual([]);
  });
});
