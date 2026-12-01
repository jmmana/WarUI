import { describe, expect, it, vi } from 'vitest';
import {
  canStartDrag,
  resolveSnapPoints,
  SheetSnapModel,
  type SnapChangeDetail,
} from './sheet-snap.js';

const HEIGHT = 800;

function model(
  options: ConstructorParameters<typeof SheetSnapModel>[0] = {
    snapPoints: ['50%', '90%'],
  },
) {
  const snapChange = vi.fn<(detail: SnapChangeDetail) => void>();
  const dismiss = vi.fn();
  return {
    snapChange,
    dismiss,
    sheet: new SheetSnapModel(options, HEIGHT, { snapChange, dismiss }),
  };
}

describe('resolveSnapPoints', () => {
  it('sorts ascending and removes duplicate heights', () => {
    const resolved = resolveSnapPoints(['90%', '50%', '50%'], HEIGHT);
    expect(resolved).toEqual([
      { value: '50%', height: 400 },
      { value: '90%', height: 720 },
    ]);
  });

  it('accepts px values and defaults to a full-height point', () => {
    expect(resolveSnapPoints(['320px'], HEIGHT)[0]?.height).toBe(320);
    expect(resolveSnapPoints([], HEIGHT)).toEqual([
      { value: '100%', height: 800 },
    ]);
  });

  it('rejects invalid values', () => {
    expect(() => resolveSnapPoints(['half'], HEIGHT)).toThrow(TypeError);
  });
});

describe('SheetSnapModel keyboard', () => {
  it('moves between snap points with Up and Down and emits snapChange', () => {
    const { sheet, snapChange } = model();
    expect(sheet.index).toBe(0);
    expect(sheet.step('ArrowUp')).toBe(true);
    expect(sheet.index).toBe(1);
    expect(snapChange).toHaveBeenLastCalledWith({ index: 1, value: '90%' });
    expect(sheet.step('ArrowUp')).toBe(false);
    expect(snapChange).toHaveBeenCalledTimes(1);
    expect(sheet.step('ArrowDown')).toBe(true);
    expect(snapChange).toHaveBeenLastCalledWith({ index: 0, value: '50%' });
    expect(sheet.step('ArrowDown')).toBe(false);
    expect(sheet.step('Enter')).toBe(false);
  });

  it('honours defaultSnapPoint by value or index', () => {
    expect(
      model({ snapPoints: ['50%', '90%'], defaultSnapPoint: '90%' }).sheet.index,
    ).toBe(1);
    expect(
      model({ snapPoints: ['50%', '90%'], defaultSnapPoint: 1 }).sheet.index,
    ).toBe(1);
  });

  it('describes the height for aria-valuetext', () => {
    expect(model().sheet.valueText()).toBe(
      'Sheet height 50%, snap point 1 of 2',
    );
  });

  it('keeps the current value when resized', () => {
    const { sheet } = model();
    sheet.step('ArrowUp');
    sheet.resize(1000);
    expect(sheet.value).toBe('90%');
    expect(sheet.height).toBe(900);
  });
});

describe('SheetSnapModel release', () => {
  it('settles at the nearest snap point', () => {
    const { sheet, snapChange } = model();
    expect(sheet.release(450)).toEqual({ action: 'snap', index: 0 });
    expect(snapChange).not.toHaveBeenCalled();
    expect(sheet.release(600)).toEqual({ action: 'snap', index: 1 });
    expect(snapChange).toHaveBeenCalledWith({ index: 1, value: '90%' });
  });

  it('adjusts for release velocity', () => {
    expect(model().sheet.release(450, 1)).toEqual({ action: 'snap', index: 1 });
    const insensitive = model({
      snapPoints: ['50%', '90%'],
      velocitySensitivity: 0,
    });
    expect(insensitive.sheet.release(450, 1)).toEqual({
      action: 'snap',
      index: 0,
    });
  });

  it('dismisses below the threshold', () => {
    const { sheet, dismiss } = model();
    // Default threshold 0.3: dismiss below 400 * 0.7 = 280.
    expect(sheet.release(300)).toEqual({ action: 'snap', index: 0 });
    expect(dismiss).not.toHaveBeenCalled();
    expect(sheet.release(250)).toEqual({ action: 'dismiss' });
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('dismisses on a fast downward flick', () => {
    const { sheet, dismiss } = model();
    expect(sheet.release(400, -1)).toEqual({ action: 'dismiss' });
    expect(dismiss).toHaveBeenCalled();
  });

  it('uses a custom dismissThreshold', () => {
    const { sheet } = model({ snapPoints: ['50%'], dismissThreshold: 0.8 });
    expect(sheet.release(100)).toEqual({ action: 'snap', index: 0 });
    expect(sheet.release(60)).toEqual({ action: 'dismiss' });
  });

  it('never dismisses when dragToDismiss is off', () => {
    const { sheet, dismiss } = model({
      snapPoints: ['50%', '90%'],
      dragToDismiss: false,
    });
    expect(sheet.release(10)).toEqual({ action: 'snap', index: 0 });
    expect(dismiss).not.toHaveBeenCalled();
  });

  it('acts as a fixed sheet plus dismissal with one snap point', () => {
    const { sheet, snapChange, dismiss } = model({ snapPoints: ['100%'] });
    expect(sheet.release(790)).toEqual({ action: 'snap', index: 0 });
    expect(sheet.step('ArrowUp')).toBe(false);
    expect(snapChange).not.toHaveBeenCalled();
    expect(sheet.release(400)).toEqual({ action: 'dismiss' });
    expect(dismiss).toHaveBeenCalled();
  });

  it('clamps live drag heights', () => {
    const { sheet } = model();
    expect(sheet.clamp(-5)).toBe(0);
    expect(sheet.clamp(5000)).toBe(720);
  });
});

describe('canStartDrag', () => {
  it('starts from the handle always and from the list only at the top', () => {
    expect(canStartDrag({ fromHandle: true, listScrollTop: 120 })).toBe(true);
    expect(canStartDrag({ fromHandle: false, listScrollTop: 0 })).toBe(true);
    expect(canStartDrag({ fromHandle: false, listScrollTop: 12 })).toBe(false);
  });
});