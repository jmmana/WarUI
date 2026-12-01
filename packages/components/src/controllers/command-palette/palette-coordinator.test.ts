import { describe, expect, it, vi } from 'vitest';
import {
  PaletteCoordinator,
  coordinatorFor,
  currentPalette,
  type CoordinatedPalette,
  type SingletonPolicy,
} from './palette-coordinator.js';

function palette(
  policy: SingletonPolicy = 'replace',
  singleton = true,
): CoordinatedPalette & {
  close: ReturnType<typeof vi.fn>;
  setInert: ReturnType<typeof vi.fn>;
  focusInput: ReturnType<typeof vi.fn>;
} {
  return {
    singleton,
    singletonPolicy: policy,
    close: vi.fn(),
    setInert: vi.fn(),
    focusInput: vi.fn(),
  };
}

describe('PaletteCoordinator', () => {
  it('replaces the open palette with reason "replaced"', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette();
    const b = palette();
    expect(coordinator.requestOpen(a)).toBe(true);
    expect(coordinator.requestOpen(b)).toBe(true);
    expect(a.close).toHaveBeenCalledWith('replaced');
    expect(coordinator.current).toBe(b);
  });

  it('refuses the second open under "block"', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette('block');
    const b = palette('block');
    coordinator.requestOpen(a);
    expect(coordinator.requestOpen(b)).toBe(false);
    expect(a.close).not.toHaveBeenCalled();
    expect(coordinator.current).toBe(a);
  });

  it('stacks and returns focus layer by layer', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette('stack');
    const b = palette('stack');
    const c = palette('stack');
    coordinator.requestOpen(a);
    coordinator.requestOpen(b);
    coordinator.requestOpen(c);
    expect(a.setInert).toHaveBeenCalledWith(true);
    expect(b.setInert).toHaveBeenCalledWith(true);
    expect(coordinator.current).toBe(c);

    expect(coordinator.release(c)).toBe(true);
    expect(b.setInert).toHaveBeenLastCalledWith(false);
    expect(b.focusInput).toHaveBeenCalledTimes(1);
    expect(coordinator.current).toBe(b);

    expect(coordinator.release(b)).toBe(true);
    expect(a.focusInput).toHaveBeenCalledTimes(1);

    expect(coordinator.release(a)).toBe(false);
    expect(coordinator.current).toBeNull();
  });

  it('does not touch focus when a hidden lower layer is destroyed', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette('stack');
    const b = palette('stack');
    coordinator.requestOpen(a);
    coordinator.requestOpen(b);
    expect(coordinator.release(a)).toBe(false);
    expect(a.focusInput).not.toHaveBeenCalled();
    expect(coordinator.current).toBe(b);
  });

  it('allows several palettes when singleton is off', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette('replace', false);
    const b = palette('replace', false);
    coordinator.requestOpen(a);
    coordinator.requestOpen(b);
    expect(a.close).not.toHaveBeenCalled();
    expect(coordinator.current).toBe(b);
  });

  it('treats a repeated open of the same palette as already open', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette('block');
    coordinator.requestOpen(a);
    expect(coordinator.requestOpen(a)).toBe(true);
  });

  it('tolerates close() releasing during a replace', () => {
    const coordinator = new PaletteCoordinator();
    const a = palette();
    a.close.mockImplementation(() => coordinator.release(a));
    const b = palette();
    coordinator.requestOpen(a);
    coordinator.requestOpen(b);
    expect(coordinator.current).toBe(b);
  });

  it('exposes the current palette per document', () => {
    expect(currentPalette(document)).toBeNull();
    const a = palette();
    coordinatorFor(document).requestOpen(a);
    expect(currentPalette(document)).toBe(a);
    coordinatorFor(document).release(a);
    expect(currentPalette(document)).toBeNull();
  });
});