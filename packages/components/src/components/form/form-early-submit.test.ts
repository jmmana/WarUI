/** A submit pressed before the form code is here: sent once, never lost. */
import { describe, expect, it, vi } from 'vitest';

const gate = vi.hoisted(() => {
  let open!: () => void;
  const arrived = new Promise<void>((resolve) => (open = resolve));
  return { open, arrived };
});

vi.mock('./features/engine.js', async (importOriginal) => {
  await gate.arrived;
  // The loader also reads `styles`, which this part does not have.
  return { ...(await importOriginal<object>()), styles: undefined };
});

describe('a submit before the form code arrives', () => {
  it('is held and sent once, however often it was pressed', async () => {
    await import('./war-form.js');
    document.body.innerHTML =
      '<war-form><form><input name="name" value="Ana" /><button>Send</button></form></war-form>';
    const element = document.querySelector('war-form')!;
    const onSubmit = vi.fn();
    element.onSubmit = onSubmit;
    // `updateComplete` would wait for the form code, which is held back here.
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(element.formState.submitStatus).toBeUndefined();
    const form = element.formElement!;
    form.requestSubmit();
    form.requestSubmit();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onSubmit).not.toHaveBeenCalled();
    gate.open();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled(), {
      timeout: 5000,
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ name: 'Ana' });
    expect(element.formState.submitStatus).toBe('success');
  });
});
