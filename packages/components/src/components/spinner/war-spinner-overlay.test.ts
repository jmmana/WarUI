import type { CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';

function cssText(group: CSSResultGroup): string {
  if (Array.isArray(group)) return group.map((item) => cssText(item)).join('\n');
  if (group instanceof CSSStyleSheet)
    return Array.from(group.cssRules, (rule) => rule.cssText).join('\n');
  return group.cssText;
}
import {
  ButtonScope,
  HoldCounter,
  InertScope,
  ShowGate,
  computeAnchorPosition,
  isAnchorVisible,
  sanitizeMs,
  siblingsUpTo,
} from './spinner-overlay.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
  ...children: Node[]
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  spinner.append(...children);
  parent.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function card(...children: Node[]): HTMLElement {
  const box = document.createElement('div');
  box.append(...children);
  document.body.append(box);
  return box;
}

function layer(spinner: WarSpinner): HTMLElement {
  const found = spinner.shadowRoot?.querySelector<HTMLElement>('.layer');
  if (!found) throw new Error('no layer');
  return found;
}

function layerVar(spinner: WarSpinner, name: string): string {
  return layer(spinner).style.getPropertyValue(name);
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.removeAttribute('aria-busy');
  vi.useRealTimers();
});

// SPIN-A03-F01 Container overlay
test('the overlay covers its container only while loading and leaves the content alone', async () => {
  const content = document.createElement('p');
  content.textContent = 'Rows';
  const box = card(content);
  const spinner = await add({ overlay: '' }, box);
  expect(spinner.parentElement).toBe(box);
  expect(Array.from(box.children)).toEqual([content, spinner]);
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
  spinner.loading = true;
  await spinner.updateComplete;
  expect(layer(spinner).hasAttribute('data-open')).toBe(true);
  expect(layer(spinner).classList.contains('rect')).toBe(false);
  expect(content.getAttribute('style')).toBeNull();
  expect(Array.from(box.children)).toEqual([content, spinner]);
  spinner.loading = false;
  await spinner.updateComplete;
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
});

test('a static container becomes relative while covered and is restored afterwards', async () => {
  const box = card();
  box.style.position = '';
  const spinner = await add({ overlay: '', loading: '' }, box);
  expect(box.style.position).toBe('relative');
  spinner.loading = false;
  await spinner.updateComplete;
  expect(box.style.position).toBe('');
});

test('the layer inherits the rounded corners of its container', () => {
  const css = cssText(WarSpinner.styles);
  expect(css).toMatch(/\.layer\s*{[^}]*border-radius:\s*inherit/);
  expect(css).toMatch(/:host\(\[data-layer\]\)\s*{[^}]*border-radius:\s*inherit/);
});

test('the covered region is marked busy and restored', async () => {
  const box = card();
  box.setAttribute('aria-busy', 'false');
  const spinner = await add({ overlay: '', loading: '' }, box);
  expect(box.getAttribute('aria-busy')).toBe('true');
  expect(spinner.getAttribute('aria-busy')).toBe('true');
  spinner.loading = false;
  await spinner.updateComplete;
  expect(box.getAttribute('aria-busy')).toBe('false');
  const other = card();
  const second = await add({ overlay: '', loading: '' }, other);
  second.loading = false;
  await second.updateComplete;
  expect(other.hasAttribute('aria-busy')).toBe(false);
});

test('a zero-size container and a missing parent do not break the overlay', async () => {
  const box = card();
  box.style.inlineSize = '0';
  box.style.blockSize = '0';
  const spinner = await add({ overlay: '', loading: '' }, box);
  expect(layer(spinner).hasAttribute('data-open')).toBe(true);
  const loose = new WarSpinner();
  loose.overlay = true;
  loose.loading = true;
  document.body.append(loose);
  await loose.updateComplete;
  expect(layer(loose).hasAttribute('data-open')).toBe(true);
});

test('a target elsewhere is tracked on scroll and resize', async () => {
  const target = card();
  target.id = 'table';
  const rect = { top: 10, left: 20, right: 220, bottom: 110, width: 200, height: 100 };
  vi.spyOn(target, 'getBoundingClientRect').mockImplementation(
    () => rect as DOMRect,
  );
  const spinner = await add({ overlay: '', loading: '', target: '#table' });
  expect(layer(spinner).classList.contains('rect')).toBe(true);
  expect(spinner.style.getPropertyValue('--war-spinner-rect-top')).toBe('10px');
  expect(spinner.style.getPropertyValue('--war-spinner-rect-inline')).toBe('200px');
  rect.top = 40;
  window.dispatchEvent(new Event('scroll'));
  expect(spinner.style.getPropertyValue('--war-spinner-rect-top')).toBe('40px');
  spinner.loading = false;
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-rect-top')).toBe('');
});

// SPIN-A03-F02 Full-page overlay
test('fullscreen covers the viewport, marks the page busy and is removed on completion', async () => {
  const page = card();
  const spinner = await add({ fullscreen: '' });
  expect(layer(spinner).classList.contains('fullscreen')).toBe(true);
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
  spinner.loading = true;
  await spinner.updateComplete;
  expect(layer(spinner).hasAttribute('data-open')).toBe(true);
  expect(document.body.getAttribute('aria-busy')).toBe('true');
  expect(page.hasAttribute('inert')).toBe(true);
  await spinner.hide();
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
  expect(document.body.hasAttribute('aria-busy')).toBe(false);
  expect(page.hasAttribute('inert')).toBe(false);
});

test('the layering is configurable', async () => {
  const spinner = await add({ fullscreen: '', loading: '' });
  expect(layerVar(spinner, '--war-spinner-layer-z')).toBe('');
  spinner.zIndex = 4000;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-layer-z')).toBe('4000');
  spinner.setAttribute('z-index', '12');
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-layer-z')).toBe('12');
  spinner.zIndex = Number.NaN;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-layer-z')).toBe('');
});

// SPIN-A03-F03 Backdrop styling
test('opacity and blur are independent and the colour follows the theme by default', async () => {
  const spinner = await add({ overlay: '', loading: '' }, card());
  expect(layerVar(spinner, '--war-spinner-backdrop-color')).toBe('');
  expect(layerVar(spinner, '--war-spinner-backdrop-opacity')).toBe('0.7');
  expect(layerVar(spinner, '--war-spinner-backdrop-blur')).toBe('0px');
  spinner.backdropOpacity = 0.3;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-backdrop-opacity')).toBe('0.3');
  expect(layerVar(spinner, '--war-spinner-backdrop-blur')).toBe('0px');
  spinner.backdropBlur = 6;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-backdrop-opacity')).toBe('0.3');
  expect(layerVar(spinner, '--war-spinner-backdrop-blur')).toBe('6px');
});

test('a custom colour, zero opacity and out-of-range values are handled', async () => {
  const spinner = await add({ overlay: '', loading: '' }, card());
  spinner.backdropColor = 'var(--war-color-surface-overlay)';
  spinner.backdropOpacity = 0;
  spinner.backdropBlur = 500;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-backdrop-color')).toBe('var(--war-color-surface-overlay)');
  expect(layerVar(spinner, '--war-spinner-backdrop-opacity')).toBe('0');
  expect(layerVar(spinner, '--war-spinner-backdrop-blur')).toBe('40px');
  expect(spinner.shadowRoot?.querySelector('.panel')?.hasAttribute('data-chip')).toBe(true);
  spinner.backdropOpacity = 7;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-backdrop-opacity')).toBe('1');
  const css = cssText(WarSpinner.styles);
  expect(css).toContain('@supports (backdrop-filter: blur(1px))');
  expect(css).toMatch(/forced-colors: active\)\s*{\s*\.backdrop\s*{[^}]*Canvas/);
});

// SPIN-A03-F04 Blocking interaction
test('blocking makes the covered content inert and returns focus afterwards', async () => {
  const input = document.createElement('input');
  const other = document.createElement('button');
  const box = card(input, other);
  const spinner = await add({ overlay: '' }, box);
  input.focus();
  expect(document.activeElement).toBe(input);
  spinner.loading = true;
  await spinner.updateComplete;
  expect(input.hasAttribute('inert')).toBe(true);
  expect(other.hasAttribute('inert')).toBe(true);
  expect(spinner.hasAttribute('inert')).toBe(false);
  expect(layer(spinner).hasAttribute('data-block')).toBe(true);
  input.blur();
  spinner.loading = false;
  await spinner.updateComplete;
  expect(input.hasAttribute('inert')).toBe(false);
  expect(document.activeElement).toBe(input);
});

test('non-blocking mode passes events and does not touch the content', async () => {
  const input = document.createElement('input');
  const box = card(input);
  const spinner = await add(
    { overlay: '', loading: '', 'block-interaction': 'false' },
    box,
  );
  expect(input.hasAttribute('inert')).toBe(false);
  expect(layer(spinner).hasAttribute('data-block')).toBe(false);
  spinner.blockInteraction = true;
  await spinner.updateComplete;
  expect(input.hasAttribute('inert')).toBe(true);
  spinner.blockInteraction = false;
  await spinner.updateComplete;
  expect(input.hasAttribute('inert')).toBe(false);
});

test('content that was already inert stays inert', async () => {
  const input = document.createElement('input');
  input.setAttribute('inert', '');
  const box = card(input);
  const spinner = await add({ overlay: '', loading: '' }, box);
  spinner.loading = false;
  await spinner.updateComplete;
  expect(input.hasAttribute('inert')).toBe(true);
});

test('siblingsUpTo and InertScope cover only the spinner’s surroundings', () => {
  const root = document.createElement('div');
  root.innerHTML = '<p id="a"></p><section><i id="b"></i><span id="me"></span></section><p id="c"></p>';
  document.body.append(root);
  const me = root.querySelector('#me') as Element;
  const ids = siblingsUpTo(me, root).map((element) => element.id);
  expect(ids.sort()).toEqual(['a', 'b', 'c']);
  const scope = new InertScope();
  scope.apply(siblingsUpTo(me, root), document);
  expect(scope.active).toBe(true);
  expect(root.querySelector('#a')?.hasAttribute('inert')).toBe(true);
  scope.release();
  expect(scope.active).toBe(false);
  expect(root.querySelector('#a')?.hasAttribute('inert')).toBe(false);
});

// SPIN-A03-F05 Wrapper mode
test('wrapper mode keeps the children in place and toggles the overlay with loading', async () => {
  const content = document.createElement('div');
  content.textContent = 'Card body';
  const spinner = await add({}, document.body, content);
  expect(spinner.getAttribute('data-layer')).toBe('wrap');
  expect(content.parentElement).toBe(spinner);
  expect(spinner.shadowRoot?.querySelector('slot:not([name])')).not.toBeNull();
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
  spinner.loading = true;
  await spinner.updateComplete;
  expect(layer(spinner).hasAttribute('data-open')).toBe(true);
  expect(content.getAttribute('style')).toBeNull();
  expect(content.parentElement).toBe(spinner);
  spinner.loading = false;
  await spinner.updateComplete;
  expect(layer(spinner).hasAttribute('data-open')).toBe(false);
});

test('the wrapper adds no element besides the host and the layer, and sets the busy state on the content', async () => {
  const content = document.createElement('div');
  const second = document.createElement('div');
  const spinner = await add({ loading: '' }, document.body, content, second);
  const shadowChildren = Array.from(spinner.shadowRoot?.children ?? []).filter(
    (node) => node.tagName !== 'STYLE',
  );
  expect(shadowChildren.map((node) => node.localName)).toEqual(['slot', 'span']);
  expect(spinner.getAttribute('aria-busy')).toBe('true');
  expect(content.closest('[aria-busy="true"]')).toBe(spinner);
  expect(spinner.hasAttribute('role')).toBe(false);
  expect(spinner.shadowRoot?.querySelector('.panel')?.getAttribute('role')).toBe('status');
  expect(content.hasAttribute('inert')).toBe(true);
  expect(second.hasAttribute('inert')).toBe(true);
  spinner.loading = false;
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-busy')).toBe('false');
});

test('children added later turn a plain spinner into a wrapper', async () => {
  const spinner = await add();
  expect(spinner.hasAttribute('data-layer')).toBe(false);
  const child = document.createElement('p');
  spinner.append(child);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await spinner.updateComplete;
  expect(spinner.getAttribute('data-layer')).toBe('wrap');
  const artwork = new WarSpinner();
  const svg = document.createElement('span');
  svg.slot = 'artwork';
  artwork.append(svg);
  document.body.append(artwork);
  await artwork.updateComplete;
  expect(artwork.hasAttribute('data-layer')).toBe(false);
});

// SPIN-A03-F07 Show delay
test('ShowGate never shows work that ends before the delay and shows longer work after it', () => {
  vi.useFakeTimers();
  const log: boolean[] = [];
  const gate = new ShowGate((visible) => log.push(visible));
  gate.request(true, 200, 0);
  vi.advanceTimersByTime(199);
  gate.request(false, 200, 0);
  vi.advanceTimersByTime(1000);
  expect(log).toEqual([]);
  gate.request(true, 200, 0);
  vi.advanceTimersByTime(200);
  expect(log).toEqual([true]);
  gate.request(false, 200, 0);
  expect(log).toEqual([true, false]);
});

test('delay zero, negative and invalid values show immediately', () => {
  expect(sanitizeMs(-5)).toBe(0);
  expect(sanitizeMs(Number.NaN)).toBe(0);
  expect(sanitizeMs('abc')).toBe(0);
  expect(sanitizeMs(undefined, 7)).toBe(7);
  expect(sanitizeMs(Infinity)).toBe(0);
  vi.useFakeTimers();
  const gate = new ShowGate(() => undefined);
  expect(gate.request(true, 0, 0)).toBe(true);
});

test('a spinner with a delay stays hidden and silent for short tasks', async () => {
  vi.useFakeTimers();
  const spinner = await add({ delay: '300', active: 'false' });
  const events: string[] = [];
  spinner.addEventListener('war-show', () => events.push('show'));
  spinner.addEventListener('war-hide', () => events.push('hide'));
  await spinner.show();
  expect(spinner.visible).toBe(false);
  expect(spinner.requested).toBe(true);
  expect(spinner.getAttribute('aria-busy')).toBe('false');
  vi.advanceTimersByTime(100);
  await spinner.hide();
  vi.advanceTimersByTime(1000);
  await spinner.updateComplete;
  expect(spinner.visible).toBe(false);
  expect(events).toEqual([]);
  await spinner.show();
  vi.advanceTimersByTime(300);
  await spinner.updateComplete;
  expect(spinner.visible).toBe(true);
  expect(spinner.getAttribute('aria-busy')).toBe('true');
  expect(events).toEqual(['show']);
});

test('repeated requests do not restart the delay', () => {
  vi.useFakeTimers();
  const log: boolean[] = [];
  const gate = new ShowGate((visible) => log.push(visible));
  gate.request(true, 100, 0);
  vi.advanceTimersByTime(60);
  gate.request(true, 100, 0);
  vi.advanceTimersByTime(40);
  expect(log).toEqual([true]);
});

// SPIN-A03-F08 Minimum display time
test('the hide request is queued until the minimum has passed', () => {
  vi.useFakeTimers();
  const log: boolean[] = [];
  const gate = new ShowGate((visible) => log.push(visible));
  gate.request(true, 0, 500);
  vi.advanceTimersByTime(100);
  gate.request(false, 0, 500);
  expect(gate.shown).toBe(true);
  expect(gate.pending).toBe(true);
  vi.advanceTimersByTime(399);
  expect(gate.shown).toBe(true);
  vi.advanceTimersByTime(1);
  expect(gate.shown).toBe(false);
  expect(log).toEqual([true, false]);
});

test('showing again during the wait cancels the queued hide; zero minimum hides at once', () => {
  vi.useFakeTimers();
  const gate = new ShowGate(() => undefined);
  gate.request(true, 0, 500);
  gate.request(false, 0, 500);
  gate.request(true, 0, 500);
  vi.advanceTimersByTime(2000);
  expect(gate.shown).toBe(true);
  gate.request(false, 0, 0);
  expect(gate.shown).toBe(false);
});

test('a spinner honours minDuration and keeps events consistent with what is visible', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'min-duration': '500' });
  const events: string[] = [];
  spinner.addEventListener('war-hide', () => events.push('hide'));
  vi.advanceTimersByTime(100);
  await spinner.hide();
  expect(spinner.visible).toBe(true);
  expect(spinner.getAttribute('aria-busy')).toBe('true');
  expect(events).toEqual([]);
  vi.advanceTimersByTime(400);
  await spinner.updateComplete;
  expect(spinner.visible).toBe(false);
  expect(spinner.getAttribute('aria-busy')).toBe('false');
  expect(events).toEqual(['hide']);
});

// SPIN-A03-F09 Fade and transition effects
test('enter and leave durations are independent and effects can be disabled', async () => {
  const spinner = await add({ overlay: '', loading: '' }, card());
  expect(layer(spinner).dataset.transition).toBe('fade');
  expect(layerVar(spinner, '--war-spinner-enter')).toBe('200ms');
  expect(layerVar(spinner, '--war-spinner-leave')).toBe('150ms');
  spinner.enterDuration = 500;
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-enter')).toBe('500ms');
  expect(layerVar(spinner, '--war-spinner-leave')).toBe('150ms');
  spinner.leaveDuration = 0;
  spinner.transition = 'scale';
  await spinner.updateComplete;
  expect(layerVar(spinner, '--war-spinner-leave')).toBe('0ms');
  expect(layer(spinner).dataset.transition).toBe('scale');
  spinner.transition = 'none';
  await spinner.updateComplete;
  expect(layer(spinner).dataset.transition).toBe('none');
  spinner.transition = 'bogus';
  await spinner.updateComplete;
  expect(layer(spinner).dataset.transition).toBe('fade');
});

test('reduced motion removes the transitions and the busy state does not wait for them', async () => {
  expect(cssText(WarSpinner.styles)).toMatch(
    /prefers-reduced-motion: reduce\)[\s\S]*transition: none !important/,
  );
  const spinner = await add({ overlay: '', loading: '', 'leave-duration': '5000' }, card());
  const box = spinner.parentElement as HTMLElement;
  spinner.loading = false;
  await spinner.updateComplete;
  expect(box.hasAttribute('aria-busy')).toBe(false);
  expect(spinner.getAttribute('aria-busy')).toBe('false');
});

// SPIN-A03-F10 Shared counting across callers
test('the loader stays until every acquire has been released', async () => {
  const spinner = await add({ active: 'false' });
  const shows: string[] = [];
  spinner.addEventListener('war-show', () => shows.push('show'));
  spinner.addEventListener('war-hide', () => shows.push('hide'));
  const counts: number[] = [];
  spinner.addEventListener('war-countchange', (event) =>
    counts.push((event as CustomEvent<{ count: number }>).detail.count),
  );
  const a = spinner.acquire();
  const b = spinner.acquire();
  const c = spinner.acquire();
  await spinner.updateComplete;
  expect(spinner.count).toBe(3);
  expect(spinner.visible).toBe(true);
  a.release();
  b.release();
  await spinner.updateComplete;
  expect(spinner.visible).toBe(true);
  c.release();
  await spinner.updateComplete;
  expect(spinner.count).toBe(0);
  expect(spinner.visible).toBe(false);
  expect(shows).toEqual(['show', 'hide']);
  expect(counts).toEqual([1, 2, 3, 2, 1, 0]);
});

test('double release and release without acquire are ignored', async () => {
  const spinner = await add({ loading: '' }, card());
  expect(spinner.release()).toBe(false);
  const one = spinner.acquire();
  const two = spinner.acquire();
  expect(one.release()).toBe(true);
  expect(one.release()).toBe(false);
  expect(one.released).toBe(true);
  expect(spinner.count).toBe(1);
  expect(spinner.release(one)).toBe(false);
  expect(spinner.release()).toBe(true);
  expect(two.released).toBe(true);
  expect(spinner.count).toBe(0);
});

test('HoldCounter reset and many holds', () => {
  const counter = new HoldCounter(() => undefined);
  const handles = Array.from({ length: 1000 }, () => counter.acquire());
  expect(counter.count).toBe(1000);
  counter.reset();
  expect(counter.count).toBe(0);
  expect(handles.every((handle) => handle.released)).toBe(true);
  expect(counter.release()).toBe(false);
});

// SPIN-A03-F11 Cancel action in the overlay
test('the cancel button appears after the delay and raises the event once', async () => {
  vi.useFakeTimers();
  const spinner = await add(
    { overlay: '', loading: '', cancelable: '', 'cancel-delay': '1000' },
    card(),
  );
  const button = (): HTMLButtonElement | null =>
    spinner.shadowRoot?.querySelector('.cancel') ?? null;
  expect(button()).toBeNull();
  vi.advanceTimersByTime(999);
  await spinner.updateComplete;
  expect(button()).toBeNull();
  vi.advanceTimersByTime(1);
  await spinner.updateComplete;
  const found = button();
  expect(found?.textContent?.trim()).toBe('Cancel');
  const seen: number[] = [];
  spinner.addEventListener('war-cancel', () => seen.push(1));
  found?.click();
  found?.click();
  await spinner.updateComplete;
  expect(seen).toHaveLength(1);
  expect(button()?.getAttribute('aria-disabled')).toBe('true');
  expect(spinner.visible).toBe(true);
});

test('the cancel button is reachable, labelled, immediate without delay and gone when hidden', async () => {
  const input = document.createElement('input');
  const box = card(input);
  const spinner = await add(
    { overlay: '', loading: '', cancelable: '', 'cancel-label': 'Stop export' },
    box,
  );
  const button = spinner.shadowRoot?.querySelector<HTMLButtonElement>('.cancel');
  expect(button?.textContent?.trim()).toBe('Stop export');
  expect(button?.disabled).toBe(false);
  expect(spinner.hasAttribute('inert')).toBe(false);
  const seen: number[] = [];
  spinner.addEventListener('war-cancel', () => seen.push(1));
  spinner.loading = false;
  await spinner.updateComplete;
  expect(spinner.shadowRoot?.querySelector('.cancel')).toBeNull();
  button?.click();
  expect(seen).toHaveLength(0);
  spinner.loading = true;
  await spinner.updateComplete;
  spinner.shadowRoot?.querySelector<HTMLButtonElement>('.cancel')?.click();
  expect(seen).toHaveLength(1);
});

test('without cancelable there is no cancel button', async () => {
  const spinner = await add({ overlay: '', loading: '' }, card());
  expect(spinner.shadowRoot?.querySelector('.cancel')).toBeNull();
});

test('a spinner with delay and announce speaks nothing if work ends before delay', async () => {
  vi.useFakeTimers();
  const spinner = await add({ delay: '300', announce: '', active: 'false' });
  await spinner.show();
  vi.advanceTimersByTime(150);
  await spinner.hide();
  vi.advanceTimersByTime(1000);
  await spinner.updateComplete;
  expect(spinner.shadowRoot?.querySelector('[part="announcer"]')?.textContent).toBe('');
});

// SPIN-A03-F06 Button loading state
test('button-mode preserves width, keeps focus, marks busy and ignores clicks while loading', async () => {
  const button = document.createElement('button');
  button.type = 'button';
  let clicks = 0;
  button.addEventListener('click', () => {
    clicks += 1;
  });
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
    width: 96,
    height: 36,
    top: 0,
    left: 0,
    right: 96,
    bottom: 36,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  const spinner = new WarSpinner();
  spinner.buttonMode = true;
  spinner.textContent = 'Save';
  button.append(spinner);
  document.body.append(button);
  await spinner.updateComplete;

  button.focus();
  expect(document.activeElement).toBe(button);
  button.click();
  expect(clicks).toBe(1);
  expect(spinner.shadowRoot?.querySelector('.button-spinner')?.hasAttribute('hidden')).toBe(true);

  await spinner.show();
  expect(button.getAttribute('aria-busy')).toBe('true');
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(button.style.minInlineSize).toBe('96px');
  expect(document.activeElement).toBe(button);
  expect(spinner.shadowRoot?.querySelector('.button-spinner')?.hasAttribute('hidden')).toBe(false);
  expect(spinner.shadowRoot?.querySelector('.button-content')?.hasAttribute('hidden')).toBe(false);

  button.click();
  button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  expect(clicks).toBe(1);

  await spinner.hide();
  expect(button.hasAttribute('aria-busy')).toBe(false);
  expect(button.hasAttribute('aria-disabled')).toBe(false);
  expect(button.style.minInlineSize).toBe('');
  expect(document.activeElement).toBe(button);
  button.click();
  expect(clicks).toBe(2);
});

test('labelWhileLoading supports keep, hide, replace and custom text, and preserveWidth can turn off', async () => {
  const button = document.createElement('button');
  button.type = 'button';
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
    width: 110,
    height: 40,
    top: 0,
    left: 0,
    right: 110,
    bottom: 40,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  const spinner = new WarSpinner();
  spinner.buttonMode = true;
  spinner.labelWhileLoading = 'hide';
  spinner.textContent = 'Save changes';
  button.append(spinner);
  document.body.append(button);
  await spinner.updateComplete;

  spinner.loading = true;
  await spinner.updateComplete;
  expect(spinner.shadowRoot?.querySelector('.button-content')?.hasAttribute('hidden')).toBe(true);
  expect(button.style.inlineSize).toBe('110px');

  spinner.preserveWidth = false;
  await spinner.updateComplete;
  expect(button.style.inlineSize).toBe('');
  expect(button.style.minInlineSize).toBe('');

  spinner.preserveWidth = true;
  spinner.labelWhileLoading = 'Saving…';
  await spinner.updateComplete;
  expect(button.style.inlineSize).toBe('110px');
  expect(spinner.shadowRoot?.querySelector('.button-label')?.textContent?.trim()).toBe('Saving…');

  spinner.labelWhileLoading = 'replace';
  await spinner.updateComplete;
  expect(spinner.shadowRoot?.querySelector('.button-label')?.textContent?.trim()).toBe('Loading');
});

test('button-mode supports icon-only buttons, sibling placement and ButtonScope unit behaviour', async () => {
  const iconButton = document.createElement('button');
  iconButton.type = 'button';
  iconButton.setAttribute('aria-label', 'Refresh');
  const icon = document.createElement('span');
  icon.textContent = '↻';
  const spinner = new WarSpinner();
  spinner.buttonMode = true;
  spinner.labelWhileLoading = 'hide';
  spinner.append(icon);
  iconButton.append(spinner);
  document.body.append(iconButton);
  await spinner.updateComplete;

  spinner.loading = true;
  await spinner.updateComplete;
  expect(iconButton.getAttribute('aria-label')).toBe('Refresh');
  expect(iconButton.getAttribute('aria-busy')).toBe('true');
  expect(spinner.shadowRoot?.querySelector('.button-content')?.hasAttribute('hidden')).toBe(true);

  const siblingBtn = document.createElement('button');
  const textSpan = document.createElement('span');
  textSpan.textContent = 'Submit';
  const siblingSpinner = new WarSpinner();
  siblingSpinner.buttonMode = true;
  siblingSpinner.labelWhileLoading = 'hide';
  siblingBtn.append(siblingSpinner, textSpan);
  document.body.append(siblingBtn);
  await siblingSpinner.updateComplete;

  siblingSpinner.loading = true;
  await siblingSpinner.updateComplete;
  expect(textSpan.hidden).toBe(true);
  siblingSpinner.loading = false;
  await siblingSpinner.updateComplete;
  expect(textSpan.hidden).toBe(false);

  const scope = new ButtonScope();
  expect(scope.target).toBeUndefined();
});

// SPIN-A03-F12 Anchored and portal placement
test('anchor tracks the target element across placements, scroll, resize and RTL', async () => {
  const target = card();
  target.id = 'anchor-card';
  const rect = { top: 100, left: 200, right: 320, bottom: 160, width: 120, height: 60 };
  vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => rect as DOMRect);

  const spinner = await add({ anchor: '#anchor-card', placement: 'bottom' });
  expect(spinner.visible).toBe(true);
  expect(spinner.getAttribute('aria-controls')).toBe('anchor-card');
  expect(target.getAttribute('aria-busy')).toBe('true');
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-top')).toBe('168px');
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-start')).toBe('260px');
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-transform')).toBe('translate(-50%, 0%)');

  rect.top = 40;
  rect.bottom = 100;
  window.dispatchEvent(new Event('scroll'));
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-top')).toBe('108px');

  spinner.placement = 'top-end';
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-top')).toBe('32px');
  expect(spinner.style.getPropertyValue('--war-spinner-anchor-start')).toBe('320px');

  const rtlPos = computeAnchorPosition(rect, 'end', true, 1000, 8);
  expect(rtlPos.start).toBe(1000 - (200 - 8));
  expect(rtlPos.transform).toBe('translate(0%, -50%)');
});

test('removing or hiding the anchor hides the spinner and cleans up association', async () => {
  const target = card();
  target.id = 'removable-card';
  const spinner = await add({ anchor: '#removable-card', placement: 'top' });
  expect(spinner.visible).toBe(true);
  expect(target.getAttribute('aria-busy')).toBe('true');

  target.hidden = true;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await spinner.updateComplete;
  expect(isAnchorVisible(target, window)).toBe(false);
  expect(spinner.visible).toBe(false);
  expect(target.hasAttribute('aria-busy')).toBe(false);

  target.hidden = false;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await spinner.updateComplete;
  expect(spinner.visible).toBe(true);
  expect(target.getAttribute('aria-busy')).toBe('true');

  target.remove();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await spinner.updateComplete;
  expect(spinner.visible).toBe(false);
  expect(spinner.hasAttribute('aria-controls')).toBe(false);
});

test('portal renders into document.body outside clipped ancestors and cleans up on disconnect', async () => {
  const target = card();
  target.id = 'portal-anchor';
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
    top: 80,
    left: 100,
    right: 220,
    bottom: 140,
    width: 120,
    height: 60,
  } as DOMRect);
  const clipped = document.createElement('div');
  clipped.style.overflow = 'hidden';
  document.body.append(clipped);

  const spinner = await add({ anchor: '#portal-anchor', placement: 'end', portal: '' }, clipped);
  const portalHost = document.body.querySelector<HTMLElement>('[data-war-spinner-portal]');
  expect(portalHost).not.toBeNull();
  expect(portalHost?.parentElement).toBe(document.body);
  expect(portalHost?.shadowRoot?.querySelector('.anchored')).not.toBeNull();
  expect(portalHost?.style.getPropertyValue('--war-spinner-anchor-start')).toBe('228px');

  spinner.remove();
  expect(document.body.querySelector('[data-war-spinner-portal]')).toBeNull();
});
