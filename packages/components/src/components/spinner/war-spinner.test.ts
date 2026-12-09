import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';
import {
  boundedInt,
  formatValue,
  fractionOf,
  parseNumberList,
} from './spinner-shared.js';
import { resolveFrames } from './text.js';

async function add(
  attributes: Record<string, string> = {},
  content?: Element,
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  if (content) spinner.append(content);
  document.body.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function all(spinner: WarSpinner, selector: string): HTMLElement[] {
  return [...(spinner.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? [])];
}

function one(spinner: WarSpinner, selector: string): HTMLElement {
  const found = all(spinner, selector)[0];
  if (!found) throw new Error(`missing ${selector}`);
  return found;
}

function dash(spinner: WarSpinner): string {
  return (one(spinner, '.arc').getAttribute('style') ?? '').replace(/:\s*/g, ': ');
}

function styleText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarSpinner.styles);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// F01 ring
test('F01 ring turns at a steady linear rate and is a status with hidden drawing', async () => {
  const spinner = await add();
  expect(spinner.getAttribute('role')).toBe('status');
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
  expect(one(spinner, '.ring').getAttribute('aria-hidden')).toBe('true');
  expect(one(spinner, '.ring').classList.contains('turning')).toBe(true);
  expect(styleText()).toMatch(/war-spinner-spin var\(--war-spinner-duration\) linear infinite/);
});

test('F01 arc length changes the visible portion, including zero and a full circle', async () => {
  const spinner = await add({ 'arc-length': '180' });
  expect(dash(spinner)).toContain('stroke-dasharray: 50 100');
  spinner.arcLength = 360;
  await spinner.updateComplete;
  expect(dash(spinner)).toContain('stroke-dasharray: 100 100');
  spinner.arcLength = 0;
  await spinner.updateComplete;
  expect(one(spinner, '.arc').classList.contains('empty')).toBe(true);
  spinner.arcLength = Number.NaN;
  await spinner.updateComplete;
  expect(dash(spinner)).toContain('stroke-dasharray: 25 100');
});

test('F01 stopping pauses in place instead of removing the animation', async () => {
  const spinner = await add();
  spinner.spinning = false;
  await spinner.updateComplete;
  expect(spinner.getAttribute('spinning')).toBe('false');
  expect(one(spinner, '.stage').getAttribute('style')).toContain(
    '--war-spinner-play-state: paused',
  );
  expect(one(spinner, '.ring').classList.contains('turning')).toBe(true);
  spinner.spinning = true;
  await spinner.updateComplete;
  expect(one(spinner, '.stage').getAttribute('style')).toContain('running');
});

test('F01 spinning="false" in markup starts the spinner paused', async () => {
  const spinner = await add({ spinning: 'false' });
  expect(spinner.spinning).toBe(false);
  expect(one(spinner, '.stage').getAttribute('style')).toContain('paused');
});

test('F01 breathe makes the arc grow and shrink', async () => {
  const spinner = await add({ breathe: '' });
  expect(one(spinner, '.arc').classList.contains('breathe')).toBe(true);
});

test('reduced motion disables animations and transitions', () => {
  expect(styleText()).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
});

// F02 dots
test('F02 dot count is bounded to three to twelve', async () => {
  const spinner = await add({ type: 'dots' });
  expect(all(spinner, '.dot')).toHaveLength(3);
  for (const [input, expected] of [
    [1, 3],
    [7, 7],
    [40, 12],
    [Number.NaN, 3],
  ] as const) {
    spinner.dotCount = input;
    await spinner.updateComplete;
    expect(all(spinner, '.dot')).toHaveLength(expected);
  }
});

test('F02 motion can be bounce, pulse or orbit and falls back on invalid values', async () => {
  const spinner = await add({ type: 'dots' });
  for (const motion of ['bounce', 'pulse', 'orbit']) {
    spinner.dotMotion = motion;
    await spinner.updateComplete;
    expect(one(spinner, '.dots').classList.contains(motion)).toBe(true);
  }
  spinner.dotMotion = 'spin';
  await spinner.updateComplete;
  expect(one(spinner, '.dots').classList.contains('bounce')).toBe(true);
});

test('F02 dots are evenly spaced and the drawing is hidden', async () => {
  const spinner = await add({ type: 'dots', 'dot-count': '8', 'dot-motion': 'orbit' });
  const angles = all(spinner, '.dot').map((dot) =>
    Number(/--war-spinner-angle: ([\d.]+)deg/.exec(dot.getAttribute('style') ?? '')?.[1]),
  );
  expect(angles).toEqual([0, 45, 90, 135, 180, 225, 270, 315]);
  expect(one(spinner, '.dots').getAttribute('aria-hidden')).toBe('true');
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
});

// F03 bars
test('F03 bars carry a phase offset and the count and width are bounded', async () => {
  const spinner = await add({ type: 'bars', 'bar-count': '4', 'phase-delay': '100' });
  const delays = all(spinner, '.bar i').map((bar) =>
    parseFloat(/animation-delay: (-?[\d.]+)ms/.exec(bar.getAttribute('style') ?? '')?.[1] ?? 'x'),
  );
  expect(delays.map((delay) => Math.abs(delay))).toEqual([300, 200, 100, 0]);
  spinner.barCount = 99;
  spinner.barWidth = 0;
  await spinner.updateComplete;
  expect(all(spinner, '.bar')).toHaveLength(12);
  expect(one(spinner, '.bars').getAttribute('style')).toContain('--war-spinner-bar-width: 2');
  spinner.barCount = 0;
  spinner.barWidth = 500;
  await spinner.updateComplete;
  expect(all(spinner, '.bar')).toHaveLength(1);
  expect(one(spinner, '.bars').getAttribute('style')).toContain('--war-spinner-bar-width: 30');
});

test('F03 zero delay puts all bars in phase', async () => {
  const spinner = await add({ type: 'bars', 'phase-delay': '0' });
  const delays = new Set(all(spinner, '.bar i').map((bar) => bar.getAttribute('style')));
  expect(delays.size).toBe(1);
});

test('F03 radial and linear layouts exist', async () => {
  const spinner = await add({ type: 'bars', 'bar-layout': 'radial' });
  expect(one(spinner, '.bars').classList.contains('radial')).toBe(true);
  spinner.barLayout = 'linear';
  await spinner.updateComplete;
  expect(one(spinner, '.bars').classList.contains('linear')).toBe(true);
});

// F04 pulse
test('F04 ripples start at fixed intervals and the count is configurable', async () => {
  const spinner = await add({ type: 'pulse', 'ripple-count': '3', interval: '500' });
  const delays = all(spinner, '.ripple').map((ripple) =>
    /animation-delay: (\d+)ms/.exec(ripple.getAttribute('style') ?? '')?.[1],
  );
  expect(delays).toEqual(['0', '500', '1000']);
  expect(one(spinner, '.pulse').getAttribute('style')).toContain('1500ms');
  spinner.rippleCount = 1;
  await spinner.updateComplete;
  expect(all(spinner, '.ripple')).toHaveLength(1);
});

test('F04 the last ripple fades fully and the drawing is hidden', async () => {
  expect(styleText()).toMatch(/@keyframes war-spinner-ripple[\s\S]*?100% \{\s*opacity: 0;/);
  const spinner = await add({ type: 'pulse', interval: '5' });
  expect(one(spinner, '.pulse').getAttribute('aria-hidden')).toBe('true');
  expect(one(spinner, '.pulse').getAttribute('style')).toContain('200ms');
});

// F05 orbit
test('F05 each orbit has its own speed and direction, and the count is limited', async () => {
  const spinner = await add({ type: 'orbit', orbits: '3', 'orbit-speeds': '2, -1, 0' });
  const orbits = all(spinner, '.orbit');
  expect(orbits.map((orbit) => orbit.dataset.speed)).toEqual(['2', '-1', '0']);
  expect(orbits.map((orbit) => orbit.classList.contains('reverse'))).toEqual([false, true, false]);
  expect(orbits[2]?.classList.contains('still')).toBe(true);
  expect(orbits[0]?.getAttribute('style')).toContain('--war-spinner-orbit-duration: 0.5s');
  spinner.orbits = 9;
  await spinner.updateComplete;
  expect(all(spinner, '.orbit')).toHaveLength(3);
});

test('F05 equal speeds and missing speeds are handled', async () => {
  const spinner = await add({ type: 'orbit', 'orbit-speeds': '1,1' });
  expect(all(spinner, '.orbit').map((orbit) => orbit.dataset.speed)).toEqual(['1', '1']);
  spinner.orbitSpeeds = [3];
  await spinner.updateComplete;
  expect(all(spinner, '.orbit').map((orbit) => orbit.dataset.speed)).toEqual(['3', '-0.75']);
});

// F06 determinate
test('F06 value maps to the filled arc with progressbar semantics', async () => {
  const spinner = await add({ determinate: '', value: '64', label: 'Upload' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(spinner.getAttribute('aria-valuenow')).toBe('64');
  expect(spinner.getAttribute('aria-valuemin')).toBe('0');
  expect(spinner.getAttribute('aria-valuemax')).toBe('100');
  expect(spinner.getAttribute('aria-label')).toBe('Upload');
  expect(dash(spinner)).toContain('stroke-dasharray: 64 100');
  expect(one(spinner, '.ring').classList.contains('turning')).toBe(false);
});

test('F06 values are clamped to the range and NaN counts as min', async () => {
  const spinner = await add({ determinate: '', min: '10', max: '20' });
  for (const [value, now, filled] of [
    [5, '10', 0],
    [25, '20', 100],
    [15, '15', 50],
    [Number.NaN, '10', 0],
  ] as const) {
    spinner.value = value;
    await spinner.updateComplete;
    expect(spinner.getAttribute('aria-valuenow')).toBe(now);
    expect(dash(spinner)).toContain(`stroke-dasharray: ${filled} 100`);
  }
});

test('F06 changing the value is animated through a transition', async () => {
  expect(styleText()).toMatch(/\.ring \.arc \{[^}]*transition:\s*stroke-dasharray/);
  const spinner = await add({ determinate: '' });
  expect(one(spinner, '.stage').getAttribute('style')).toContain('--war-spinner-transition:300ms');
});

// F07 switch
test('F07 transition duration is configurable', async () => {
  const spinner = await add({ determinate: '', 'transition-duration': '900' });
  expect(one(spinner, '.stage').getAttribute('style')).toContain('900ms');
  spinner.transitionDuration = 99999;
  await spinner.updateComplete;
  expect(one(spinner, '.stage').getAttribute('style')).toContain('10000ms');
});

test('F07 the role changes between status and progressbar', async () => {
  const spinner = await add();
  expect(spinner.getAttribute('role')).toBe('status');
  spinner.determinate = true;
  spinner.value = 40;
  await spinner.updateComplete;
  expect(spinner.getAttribute('role')).toBe('progressbar');
  spinner.determinate = false;
  await spinner.updateComplete;
  expect(spinner.getAttribute('role')).toBe('status');
  expect(spinner.hasAttribute('aria-valuenow')).toBe(false);
  expect(one(spinner, '.ring').classList.contains('turning')).toBe(true);
});

test('F07 the turning arc eases to its resting position without a jump', async () => {
  const animate = vi.fn();
  (Element.prototype as unknown as { animate: unknown }).animate = animate;
  const spinner = await add();
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    transform: 'matrix(0, 1, -1, 0, 0, 0)',
  } as CSSStyleDeclaration);
  spinner.determinate = true;
  spinner.value = 100;
  await spinner.updateComplete;
  vi.restoreAllMocks();
  delete (Element.prototype as unknown as { animate?: unknown }).animate;
  expect(animate).toHaveBeenCalledTimes(1);
  const [frames, options] = animate.mock.calls[0] as [Keyframe[], KeyframeAnimationOptions];
  expect(frames).toEqual([
    { transform: 'rotate(90deg)' },
    { transform: 'rotate(270deg)' },
  ]);
  expect(options.duration).toBe(300);
});

test('F07 a zero duration skips the settle animation', async () => {
  const animate = vi.fn();
  (Element.prototype as unknown as { animate: unknown }).animate = animate;
  const spinner = await add({ 'transition-duration': '0' });
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    transform: 'matrix(1, 0, 0, 1, 0, 0)',
  } as CSSStyleDeclaration);
  spinner.determinate = true;
  await spinner.updateComplete;
  vi.restoreAllMocks();
  delete (Element.prototype as unknown as { animate?: unknown }).animate;
  expect(animate).not.toHaveBeenCalled();
});

// F08 label
test('F08 the label is formatted consistently and is the readable value text', async () => {
  const spinner = await add({ determinate: '', value: '63.6', 'show-value': '' });
  expect(one(spinner, '.value').textContent).toBe('64%');
  expect(spinner.getAttribute('aria-valuetext')).toBe('64%');
  spinner.valueFormat = '{value} of {max} MB';
  await spinner.updateComplete;
  expect(one(spinner, '.value').textContent).toBe('63.6 of 100 MB');
  expect(spinner.getAttribute('aria-valuetext')).toBe('63.6 of 100 MB');
  spinner.valueFormat = 'value';
  await spinner.updateComplete;
  expect(one(spinner, '.value').textContent).toBe('63.6');
});

test('F08 position can be centre or outside and the label stays out of the arc', async () => {
  const spinner = await add({ determinate: '', value: '10', 'show-value': '' });
  expect(one(spinner, '.stage .value.center')).toBeTruthy();
  spinner.labelPosition = 'outside';
  await spinner.updateComplete;
  expect(all(spinner, '.stage .value')).toHaveLength(0);
  expect(one(spinner, '.value.outside')).toBeTruthy();
  expect(styleText()).toMatch(/\.value\.center \{[^}]*padding: 18%/);
});

test('F08 long labels shrink and wrap, and the label is hidden without a value', async () => {
  const spinner = await add({
    determinate: '',
    'show-value': '',
    'value-format': 'Uploading very long file name {percent}',
  });
  expect(one(spinner, '.value').getAttribute('style')).toMatch(
    /--war-spinner-value-scale:0\.1/,
  );
  expect(styleText()).toContain('overflow-wrap: anywhere');
  const plain = await add({ determinate: '' });
  expect(plain.shadowRoot?.querySelector('.value')).toBeNull();
  const busy = await add({ 'show-value': '' });
  expect(busy.shadowRoot?.querySelector('.value')).toBeNull();
});

test('F08 negative values are shown when the range allows them', async () => {
  const spinner = await add({
    determinate: '',
    min: '-50',
    max: '50',
    value: '-20',
    'show-value': '',
    'value-format': 'value',
  });
  expect(one(spinner, '.value').textContent).toBe('-20');
  expect(formatValue('percent', -20, -50, 50)).toBe('30%');
});

// F09 segments
test('F09 segment count is configurable, active segments are highlighted and gaps are even', async () => {
  const spinner = await add({ segments: '5', 'active-segments': '2' });
  const segments = all(spinner, '.segment');
  expect(segments).toHaveLength(5);
  expect(segments.map((segment) => segment.classList.contains('active'))).toEqual([
    true,
    true,
    false,
    false,
    false,
  ]);
  const offsets = segments.map((segment) =>
    Number(/stroke-dashoffset: (-?[\d.]+)/.exec(segment.getAttribute('style') ?? '')?.[1]),
  );
  const steps = offsets.slice(1).map((offset, index) => offset - (offsets[index] ?? 0));
  expect(new Set(steps.map((step) => step.toFixed(6))).size).toBe(1);
  const arcs = new Set(segments.map((segment) => /stroke-dasharray: ([\d.]+)/.exec(segment.getAttribute('style') ?? '')?.[1]));
  expect(arcs.size).toBe(1);
  spinner.segmentGap = 20;
  await spinner.updateComplete;
  expect(one(spinner, '.segment').getAttribute('style')).toContain('stroke-dasharray: 52 360');
});

test('F09 progress semantics report the step out of the total', async () => {
  const spinner = await add({ segments: '5', 'active-segments': '3' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(spinner.getAttribute('aria-valuenow')).toBe('3');
  expect(spinner.getAttribute('aria-valuemax')).toBe('5');
  expect(spinner.getAttribute('aria-valuetext')).toBe('3 of 5');
});

test('F09 one segment, zero active and too many active are handled', async () => {
  const spinner = await add({ segments: '1', 'active-segments': '0' });
  expect(all(spinner, '.segment')).toHaveLength(1);
  expect(all(spinner, '.segment.active')).toHaveLength(0);
  spinner.segments = 4;
  spinner.activeSegments = 9;
  await spinner.updateComplete;
  expect(all(spinner, '.segment.active')).toHaveLength(4);
  expect(spinner.getAttribute('aria-valuenow')).toBe('4');
  spinner.activeSegments = -3;
  await spinner.updateComplete;
  expect(all(spinner, '.segment.active')).toHaveLength(0);
});

// F10 artwork
test('F10 any element can be the artwork and motion presets apply to it', async () => {
  const art = document.createElement('div');
  art.slot = 'artwork';
  const spinner = await add({ 'artwork-motion': 'bounce' }, art);
  expect(spinner.resolvedKind).toBe('artwork');
  expect(all(spinner, '.ring')).toHaveLength(0);
  const wrapper = one(spinner, '.artwork');
  expect(wrapper.hidden).toBe(false);
  expect(wrapper.classList.contains('bounce')).toBe(true);
  for (const motion of ['rotate', 'pulse', 'none']) {
    spinner.artworkMotion = motion;
    await spinner.updateComplete;
    expect(one(spinner, '.artwork').classList.contains(motion)).toBe(true);
  }
});

test('F10 the default shape returns when the artwork is removed or the slot is missing', async () => {
  const spinner = await add();
  expect(one(spinner, '.artwork').hidden).toBe(true);
  const art = document.createElement('span');
  art.slot = 'artwork';
  spinner.append(art);
  spinner.requestUpdate();
  await spinner.updateComplete;
  expect(all(spinner, '.ring')).toHaveLength(0);
  art.remove();
  spinner.requestUpdate();
  await spinner.updateComplete;
  expect(all(spinner, '.ring')).toHaveLength(1);
});

test('F10 artwork is decorative unless it has its own text', async () => {
  const plain = document.createElement('div');
  plain.slot = 'artwork';
  const spinner = await add({}, plain);
  expect(one(spinner, '.artwork').getAttribute('aria-hidden')).toBe('true');
  const named = document.createElement('div');
  named.slot = 'artwork';
  named.setAttribute('aria-label', 'Brand mark');
  const other = await add({}, named);
  expect(one(other, '.artwork').getAttribute('aria-hidden')).toBe('false');
  expect(styleText()).toMatch(/::slotted\(\*\) \{[^}]*max-inline-size: 100%/);
});

// F11 image
test('F11 the image scales to the size and is hidden from assistive technology', async () => {
  const spinner = await add({ src: '/logo.svg', 'image-motion': 'turn' });
  expect(spinner.resolvedKind).toBe('image');
  const img = one(spinner, 'img');
  expect(img.getAttribute('src')).toBe('/logo.svg');
  expect(img.getAttribute('alt')).toBe('');
  expect(one(spinner, '.image').getAttribute('aria-hidden')).toBe('true');
  expect(one(spinner, '.image').classList.contains('turn')).toBe(true);
  expect(styleText()).toMatch(/\.image img \{[^}]*object-fit: contain/);
  expect(spinner.getAttribute('role')).toBe('status');
});

test('F11 reveal follows the value', async () => {
  const spinner = await add({ src: '/logo.svg', 'reveal-progress': '', value: '25' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(one(spinner, '.image').getAttribute('style')).toContain('inset(75% 0 0 0)');
  spinner.value = 100;
  await spinner.updateComplete;
  expect(one(spinner, '.image').getAttribute('style')).toContain('inset(0% 0 0 0)');
});

test('F11 a fallback ring appears when the image fails and resets with a new source', async () => {
  const spinner = await add({ src: '/broken.png' });
  one(spinner, 'img').dispatchEvent(new Event('error'));
  await spinner.updateComplete;
  expect(all(spinner, 'img')).toHaveLength(0);
  expect(all(spinner, '.ring')).toHaveLength(1);
  spinner.src = '/other.png';
  await spinner.updateComplete;
  expect(all(spinner, 'img')).toHaveLength(1);
});

// F12 text
test('F12 frame sets can be chosen or supplied and the layout width stays stable', async () => {
  const spinner = await add({ type: 'text', frames: 'line' });
  expect(all(spinner, '.frame').map((frame) => frame.textContent)).toEqual(['-', '\\', '|', '/']);
  spinner.frames = 'a|bbb|c';
  await spinner.updateComplete;
  expect(all(spinner, '.frame')).toHaveLength(3);
  expect(all(spinner, '.frame[data-active]')).toHaveLength(1);
  spinner.frames = ['x', 'yy'];
  await spinner.updateComplete;
  expect(all(spinner, '.frame')).toHaveLength(2);
  expect(styleText()).toMatch(/\.frames \.frame \{[^}]*grid-area: 1 \/ 1/);
  expect(one(spinner, '.frames').getAttribute('aria-hidden')).toBe('true');
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
});

test('F12 the interval is configurable and spinning stops the frames', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', undefined);
  const spinner = await add({ type: 'text', frames: 'a|b|c', 'frame-interval': '100' });
  const active = (): string | null | undefined =>
    one(spinner, '.frame[data-active]').textContent;
  expect(active()).toBe('a');
  await vi.advanceTimersByTimeAsync(100);
  await spinner.updateComplete;
  expect(active()).toBe('b');
  await vi.advanceTimersByTimeAsync(200);
  await spinner.updateComplete;
  expect(active()).toBe('a');
  spinner.spinning = false;
  await spinner.updateComplete;
  await vi.advanceTimersByTimeAsync(1000);
  await spinner.updateComplete;
  expect(active()).toBe('a');
  spinner.remove();
  expect(vi.getTimerCount()).toBe(0);
});

test('F12 empty frames fall back to the default set and very fast intervals are bounded', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', undefined);
  const spinner = await add({ type: 'text', frames: '||', 'frame-interval': '1' });
  expect(all(spinner, '.frame')).toHaveLength(10);
  await vi.advanceTimersByTimeAsync(15);
  await spinner.updateComplete;
  expect(one(spinner, '.frame[data-active]').textContent).toBe('⠋');
  await vi.advanceTimersByTimeAsync(2);
  await spinner.updateComplete;
  expect(one(spinner, '.frame[data-active]').textContent).toBe('⠙');
});

test('F12 reduced motion shows a still first frame', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const spinner = await add({ type: 'text' });
  expect(vi.getTimerCount()).toBe(0);
  expect(all(spinner, '.frame[data-active]')).toHaveLength(1);
});

// shared behaviour
test('invalid type and size fall back to ring and md', async () => {
  const spinner = await add({ type: 'blob', size: 'huge' });
  expect(spinner.resolvedKind).toBe('ring');
  expect(spinner.getAttribute('size')).toBe('md');
});

test('every type can be swapped without changing the surrounding code', async () => {
  const spinner = await add();
  const marks = { ring: '.ring', dots: '.dots', bars: '.bars', pulse: '.pulse', orbit: '.orbits', text: '.frames' };
  for (const [type, selector] of Object.entries(marks)) {
    spinner.type = type;
    await spinner.updateComplete;
    expect(all(spinner, selector)).toHaveLength(1);
    expect(spinner.getAttribute('role')).toBe('status');
  }
});

test('helpers clamp and parse defensively', () => {
  expect(boundedInt(7.6, 0, 10, 1)).toBe(8);
  expect(boundedInt('x', 0, 10, 1)).toBe(1);
  expect(fractionOf(5, 5, 5)).toBe(0);
  expect(parseNumberList('1,,x', 3, [9, 8, 7])).toEqual([1, 8, 7]);
  expect(resolveFrames(undefined)).toHaveLength(10);
  expect(resolveFrames('constructor')).toEqual(['constructor']);
});
