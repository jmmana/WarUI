import { afterEach, expect, test, vi } from 'vitest';
import { WarDivider, parseLength, parseThickness } from './war-divider.js';

async function add(
  attributes: Record<string, string> = {},
): Promise<WarDivider> {
  const divider = new WarDivider();
  for (const [name, value] of Object.entries(attributes))
    divider.setAttribute(name, value);
  document.body.append(divider);
  await divider.updateComplete;
  return divider;
}

function line(divider: WarDivider): HTMLElement {
  const part = divider.shadowRoot?.querySelector('[part="line"]');
  if (!(part instanceof HTMLElement)) throw new Error('no line');
  return part;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

test('F01 renders a horizontal separator by default and falls back on invalid orientation', async () => {
  const divider = await add();
  expect(divider.getAttribute('role')).toBe('separator');
  expect(divider.getAttribute('aria-orientation')).toBe('horizontal');
  divider.setAttribute('orientation', 'diagonal');
  await divider.updateComplete;
  expect(divider.resolvedOrientation).toBe('horizontal');
  expect(divider.getAttribute('aria-orientation')).toBe('horizontal');
});

test('F02 reflects the vertical orientation', async () => {
  const divider = await add({ orientation: 'vertical' });
  expect(divider.getAttribute('aria-orientation')).toBe('vertical');
  expect(divider.resolvedOrientation).toBe('vertical');
});

test('F03 sets the line style and ignores invalid styles', async () => {
  const divider = await add({ 'line-style': 'dashed' });
  expect(line(divider).style.getPropertyValue('--war-divider-style')).toBe(
    'dashed',
  );
  divider.setAttribute('line-style', 'wiggly');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-style')).toBe(
    'solid',
  );
});

test('F04 parses thickness and length and ignores invalid values', async () => {
  expect(parseThickness('3')).toBe('3px');
  expect(parseThickness('3px')).toBe('3px');
  expect(parseThickness('thick')).toContain('* 4');
  expect(parseThickness('9999')).toBe('64px');
  expect(parseThickness('-2')).toBeUndefined();
  expect(parseThickness('url(x)')).toBeUndefined();
  expect(parseLength('50%')).toBe('50%');
  expect(parseLength('120')).toBe('120px');
  expect(parseLength('250%')).toBe('100%');
  expect(parseLength('calc(1px)')).toBeUndefined();
  const divider = await add({ thickness: '4', length: '50%' });
  const style = line(divider).style;
  expect(style.getPropertyValue('--war-divider-size')).toBe('4px');
  expect(style.getPropertyValue('--war-divider-length')).toBe('50%');
  divider.setAttribute('thickness', 'bogus');
  divider.setAttribute('length', 'bogus');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-size')).toBe('');
  expect(line(divider).style.getPropertyValue('--war-divider-length')).toBe('');
});

test('F05 clamps opacity and reflects the tone', async () => {
  const divider = await add({ tone: 'danger', opacity: '5' });
  expect(divider.getAttribute('tone')).toBe('danger');
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '1',
  );
  divider.setAttribute('opacity', '0.4');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '0.4',
  );
  divider.setAttribute('opacity', 'abc');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '',
  );
});

test('F06 reflects the gradient and F09/F10 the cap and pattern', async () => {
  const divider = await add({
    gradient: 'fade',
    cap: 'round',
    pattern: 'wavy',
  });
  expect(divider.getAttribute('gradient')).toBe('fade');
  expect(divider.getAttribute('cap')).toBe('round');
  expect(divider.getAttribute('pattern')).toBe('wavy');
});

test('F07 sets inset on the start or both sides', async () => {
  const divider = await add({ inset: 'start' });
  expect(divider.style.getPropertyValue('--war-divider-inset-start')).toContain(
    'space-xl',
  );
  expect(divider.style.getPropertyValue('--war-divider-inset-end')).toBe('');
  divider.setAttribute('inset', 'both');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-inset-end')).toContain(
    'space-xl',
  );
  divider.setAttribute('inset', 'nonsense');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-inset-start')).toBe('');
});

test('F08 maps spacing to tokens and ignores invalid values', async () => {
  const divider = await add({ spacing: 'lg' });
  expect(divider.style.getPropertyValue('--war-divider-gap')).toBe(
    'var(--war-space-lg)',
  );
  divider.setAttribute('spacing', '-5');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-gap')).toBe('0');
});

test('F11 hairline uses one device pixel', async () => {
  vi.stubGlobal('devicePixelRatio', 2);
  const divider = await add({ hairline: '' });
  expect(line(divider).style.getPropertyValue('--war-divider-size')).toBe(
    '0.5px',
  );
});

test('F12 draws in when intersecting, at once without an observer', async () => {
  let notify: (entries: { isIntersecting: boolean }[]) => void = () =>
    undefined;
  const disconnect = vi.fn();
  class FakeObserver {
    constructor(callback: typeof notify) {
      notify = callback;
    }
    observe = vi.fn();
    disconnect = disconnect;
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  const divider = await add({ 'draw-in': '' });
  expect(divider.hasAttribute('data-drawn')).toBe(false);
  notify([{ isIntersecting: true }]);
  expect(divider.hasAttribute('data-drawn')).toBe(true);
  expect(disconnect).toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.stubGlobal('IntersectionObserver', undefined);
  const instant = await add({ 'draw-in': '' });
  expect(instant.hasAttribute('data-drawn')).toBe(true);
});

test('registers the war-divider element', () => {
  expect(customElements.get('war-divider')).toBe(WarDivider);
});
