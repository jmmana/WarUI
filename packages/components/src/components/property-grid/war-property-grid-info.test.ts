import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import { formatFirstSentence } from './info-tip.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { width: 1, color: 'ink', bare: 0 },
    descriptors: {
      width: { description: 'How **wide** it is. Zero draws nothing.' },
      color: { tooltip: 'Of the line.', description: 'The colour. More.' },
    },
    help: { format: 'markdown' },
    infoTooltip: { enabled: true },
    showHelpPanel: false,
    ...props,
  });
  const log: string[] = [];
  for (const name of ['open', 'close'])
    grid.addEventListener(`war-tooltip-${name}`, (event) => {
      const { path } = (event as CustomEvent<{ path: string }>).detail;
      log.push(`${name} ${path}`);
    });
  return { grid, log };
};

const getButtons = (grid: WarPropertyGrid) => [
  ...grid.renderRoot.querySelectorAll<HTMLButtonElement>('[part="info"]'),
];
const getTip = (button: HTMLElement) =>
  button.nextElementSibling as HTMLElement;
const isOpen = (button: HTMLElement) =>
  getTip(button).hasAttribute('data-open');
const point = (element: Element, type: 'enter' | 'leave') =>
  element.dispatchEvent(new PointerEvent(`pointer${type}`));

describe('war-property-grid: info buttons', () => {
  it('PROP-A18-F06 is off unless asked for', async () => {
    const { grid } = await open({ infoTooltip: undefined });
    expect(getButtons(grid)).toEqual([]);
  });

  it('PROP-A18-F06 shows a button only where there is a text', async () => {
    const { grid } = await open();
    const [width, color, ...others] = getButtons(grid);
    expect(others).toEqual([]);
    expect(width!.getAttribute('aria-label')).toBe('More info about Width');
    const tip = getTip(width!);
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(width!.getAttribute('aria-describedby')).toBe(tip.id);
    expect(tip.textContent).toBe('How wide it is.');
    expect(getTip(color!).textContent).toBe('Of the line.');
  });

  it('PROP-A18-F06 takes the text from the source asked for', async () => {
    const { grid } = await open();
    const read = () =>
      getButtons(grid).map((button) => getTip(button).textContent);
    grid.infoTooltip = { enabled: true, source: 'tooltip' };
    await grid.updateComplete;
    expect(read()).toEqual(['Of the line.']);
    grid.infoTooltip = { enabled: true, source: 'description' };
    await grid.updateComplete;
    expect(read()).toEqual([
      'How wide it is. Zero draws nothing.',
      'The colour. More.',
    ]);
  });

  it('PROP-A18-F06 cuts a first sentence at 160 characters', () => {
    expect(formatFirstSentence('See 1.5 now? Yes.')).toBe('See 1.5 now?');
    const long = formatFirstSentence('word '.repeat(60));
    expect(long.length).toBeLessThanOrEqual(161);
    expect(long.endsWith('…')).toBe(true);
  });

  it('PROP-A18-F06 opens on focus and closes on blur and Escape', async () => {
    const { grid, log } = await open();
    const [button] = getButtons(grid);
    button!.focus();
    expect(isOpen(button!)).toBe(true);
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    button!.dispatchEvent(escape);
    expect(isOpen(button!)).toBe(false);
    expect(escape.defaultPrevented).toBe(true);
    button!.blur();
    button!.focus();
    button!.blur();
    expect(isOpen(button!)).toBe(false);
    expect(log).toEqual([
      'open width',
      'close width',
      'open width',
      'close width',
    ]);
  });

  it('PROP-A18-F06 can be hovered and waits before closing', async () => {
    const { grid } = await open();
    const [button] = getButtons(grid);
    vi.useFakeTimers();
    point(button!, 'enter');
    await vi.advanceTimersByTimeAsync(299);
    expect(isOpen(button!)).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    point(button!, 'leave');
    await vi.advanceTimersByTimeAsync(100);
    point(getTip(button!), 'enter');
    await vi.advanceTimersByTimeAsync(5000);
    expect(isOpen(button!)).toBe(true);
    point(getTip(button!), 'leave');
    await vi.advanceTimersByTimeAsync(200);
    expect(isOpen(button!)).toBe(false);
  });

  it('PROP-A18-F06 opens one at a time, also over many buttons', async () => {
    const { grid, log } = await open();
    const [width, color] = getButtons(grid);
    vi.useFakeTimers();
    point(width!, 'enter');
    point(color!, 'enter');
    await vi.advanceTimersByTimeAsync(300);
    expect(log).toEqual(['open color']);
    width!.click();
    expect([isOpen(width!), isOpen(color!)]).toEqual([true, false]);
  });
});
