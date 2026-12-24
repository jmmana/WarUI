import { afterEach, describe, expect, it, vi } from 'vitest';
import { invalidateOptions } from './async-options.js';
import {
  createGrid,
  getEditor,
  getRoot,
  getRow,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  invalidateOptions();
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

const focus = async (grid: Awaited<ReturnType<typeof createGrid>>) => {
  getEditor(grid, 'owner').dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await tick();
  await grid.updateComplete;
};

const getTexts = (grid: Awaited<ReturnType<typeof createGrid>>) =>
  [...getEditor(grid, 'owner').querySelectorAll('option')].map((one) =>
    one.textContent.trim(),
  );

describe('war-property-grid async metadata', () => {
  it('PROP-A02-F25 loads options on focus, keeps them and retries', async () => {
    const answers = [createDeferred<string[]>(), createDeferred<string[]>()];
    const signals: AbortSignal[] = [];
    const optionsProvider = vi.fn((search: string, signal: AbortSignal) => {
      signals.push(signal);
      return answers[signals.length - 1]!.promise;
    });
    const grid = await createGrid({
      descriptors: { owner: { optionsProvider }, name: {} },
      value: { owner: 'ana', name: 'x' },
    });
    const errors = vi.fn();
    grid.addEventListener('war-descriptor-load-error', errors);
    await vi.waitFor(() => expect(getEditor(grid, 'owner')).toBeTruthy());
    expect(getTexts(grid)).toEqual(['ana']);
    await focus(grid);
    expect(optionsProvider).toHaveBeenCalledWith('', signals[0]);
    expect(
      getRow(grid, 'owner').querySelector('[aria-busy="true"]'),
    ).not.toBeNull();
    answers[0]!.reject(new Error('down'));
    await tick();
    await grid.updateComplete;
    expect(errors).toHaveBeenCalledTimes(1);
    expect(getEditor(grid, 'name')).toBeTruthy();
    getRow(grid, 'owner')
      .querySelector<HTMLButtonElement>('[part="retry"]')!
      .click();
    answers[1]!.resolve(['ana', 'bo']);
    await tick();
    await grid.updateComplete;
    expect(getTexts(grid)).toEqual(['ana', 'bo']);
    await focus(grid);
    expect(optionsProvider).toHaveBeenCalledTimes(2);
  });

  it('PROP-A02-F25 drops the answer for an old object and on removal', async () => {
    const answer = createDeferred<string[]>();
    let signal: AbortSignal | undefined;
    const grid = await createGrid({
      descriptors: {
        owner: {
          optionsProvider: (_: string, given: AbortSignal) => {
            signal = given;
            return answer.promise;
          },
        },
      },
      value: { owner: 'ana' },
    });
    await vi.waitFor(() => expect(getEditor(grid, 'owner')).toBeTruthy());
    await focus(grid);
    grid.value = { owner: 'cy' };
    await grid.updateComplete;
    answer.resolve(['old']);
    await tick();
    await grid.updateComplete;
    expect(getTexts(grid)).toEqual(['cy']);
    grid.remove();
    expect(signal!.aborted).toBe(true);
  });

  it('PROP-A02-F25 joins the providers when all of them have answered', async () => {
    const first = createDeferred<Record<string, { label: string }>>();
    const second = createDeferred<Record<string, { label: string }>>();
    let tries = 0;
    const grid = await createGrid({
      descriptorProviders: [
        () => first.promise,
        () => (tries++ ? second.promise : Promise.reject(new Error('no'))),
      ],
      value: { a: 1, b: 2 },
    });
    const root = getRoot(grid);
    await vi.waitFor(() =>
      expect(root.textContent).toContain('could not be loaded'),
    );
    expect(root.textContent).toContain('Loading the fields');
    grid.retryDescriptorLoad();
    second.resolve({ b: { label: 'Second' } });
    await tick();
    await grid.updateComplete;
    expect(root.textContent).not.toContain('Second');
    first.resolve({ a: { label: 'First' } });
    await vi.waitFor(() => expect(root.textContent).toContain('First'));
    expect(root.textContent).toContain('Second');
    expect(root.textContent).not.toContain('Loading the fields');
  });
});
