import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CalendarTouchHold } from './touch-hold.js';

const element = document.createElement('div');
const down = (pointerType: string): PointerEvent => Object.assign(new Event('pointerdown'), { pointerType, pointerId: 1, clientX: 10, clientY: 10 }) as PointerEvent;
const send = (type: string, x = 10, y = 10): boolean => document.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, clientX: x, clientY: y }));
const scroll = (root: HTMLElement): boolean => !root.dispatchEvent(new Event('touchmove', { cancelable: true }));

beforeEach(() => {
  document.body.append(element);
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('CalendarTouchHold', () => {
  const open = (pointerType: string): { hold: CalendarTouchHold; lift: ReturnType<typeof vi.fn> } => {
    const hold = new CalendarTouchHold();
    const lift = vi.fn();
    hold.apply(document.body);
    hold.open(down(pointerType), element, lift);
    return { hold, lift };
  };

  it('lifts a mouse at once', () => {
    expect(open('mouse').lift).toHaveBeenCalledOnce();
  });

  it('lifts a finger after the hold, and only then keeps the page still', () => {
    const { lift, hold } = open('touch');
    expect(scroll(document.body)).toBe(false);
    vi.advanceTimersByTime(499);
    expect(lift).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(lift).toHaveBeenCalledOnce();
    expect(scroll(document.body)).toBe(true);
    send('pointerup');
    expect(scroll(document.body)).toBe(false);
    hold.close();
  });

  it('leaves a finger that moves, or is lifted, to the page', () => {
    const moved = open('touch');
    send('pointermove', 10, 40);
    vi.advanceTimersByTime(1000);
    expect(moved.lift).not.toHaveBeenCalled();
    const tapped = open('touch');
    send('pointerup');
    vi.advanceTimersByTime(1000);
    expect(tapped.lift).not.toHaveBeenCalled();
  });
});
