import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';
import { parseLength } from './spinner-shared.js';

async function add(attributes: Record<string, string> = {}): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  document.body.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function one(spinner: WarSpinner, selector: string): HTMLElement {
  const found = spinner.shadowRoot?.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
}

function maybe(spinner: WarSpinner, selector: string): HTMLElement | null {
  return spinner.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;
}

function styleText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarSpinner.styles)
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')');
}

function elementStyle(element: HTMLElement): string {
  return (element.getAttribute('style') ?? '').replace(/:\s*/g, ': ');
}

function stageStyle(spinner: WarSpinner): string {
  return (one(spinner, '.stage').getAttribute('style') ?? '').replaceAll(': ', ':');
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

// F01 size presets
test('F01 each preset has a fixed diameter and the label scales with it', () => {
  const css = styleText();
  for (const [size, diameter] of [
    ['xs', '1rem'],
    ['sm', '1.5rem'],
    ['lg', '3rem'],
    ['xl', '4rem'],
  ])
    expect(css).toContain(`:host([size='${size}']) { --war-spinner-size: ${diameter};`);
  for (const size of ['xs', 'sm', 'lg', 'xl'])
    expect(css).toMatch(new RegExp(`:host\\(\\[size='${size}'\\]\\) \\{[^}]*--war-spinner-label-size`));
  expect(css).toContain('font-size: var(--war-spinner-label-size');
});

test('F01 stroke is expressed in viewBox units so it scales with the size', async () => {
  const spinner = await add({ size: 'xl' });
  const ring = one(spinner, '.ring');
  expect(ring.getAttribute('viewBox')).toBe('0 0 100 100');
  expect(elementStyle(ring)).toContain('stroke-width: var(--war-spinner-stroke-width, 8)');
});

test('F01 unknown sizes fall back to md and size never changes semantics', async () => {
  const spinner = await add({ size: 'giant' });
  expect(spinner.getAttribute('size')).toBe('md');
  const roles = [];
  for (const size of ['xs', 'xl']) {
    spinner.size = size;
    await spinner.updateComplete;
    roles.push(spinner.getAttribute('role'));
  }
  expect(roles).toEqual(['status', 'status']);
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
});

// F02 custom and relative sizing
test('F02 lengths set the spinner size and em follows the font', async () => {
  const spinner = await add({ size: '1.5em' });
  expect(spinner.getAttribute('size')).toBe('1.5em');
  expect(spinner.style.getPropertyValue('--war-spinner-size')).toBe('1.5em');
  spinner.size = '24';
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-size')).toBe('24px');
  spinner.size = 'lg';
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-size')).toBe('');
});

test('F02 percentages follow the parent and the shape stays square', async () => {
  const spinner = await add({ size: '50%' });
  expect(spinner.hasAttribute('data-relative')).toBe(true);
  expect(spinner.style.getPropertyValue('--war-spinner-relative-size')).toBe('50%');
  expect(one(spinner, '.stage').getAttribute('style')).toContain('--war-spinner-size:100%');
  expect(styleText()).toContain('aspect-ratio: 1');
});

test('F02 zero and unparsable sizes are handled and the text alternative stays', async () => {
  const spinner = await add({ size: '0' });
  expect(spinner.style.getPropertyValue('--war-spinner-size')).toBe('0px');
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
  spinner.size = 'calc(1px + 2px)';
  await spinner.updateComplete;
  expect(spinner.getAttribute('size')).toBe('md');
  expect(parseLength(-4)).toBeUndefined();
  expect(parseLength('2REM')).toBe('2rem');
  expect(parseLength(12)).toBe('12px');
});

test('F02 a user-set inline custom property is left alone', async () => {
  const spinner = new WarSpinner();
  spinner.style.setProperty('--war-spinner-size', '5px');
  document.body.append(spinner);
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-size')).toBe('5px');
});

// F03 stroke
test('F03 width is relative to the size and clamped', async () => {
  const spinner = await add({ 'stroke-width': '4' });
  expect(elementStyle(one(spinner, '.ring'))).toContain('stroke-width: 4');
  spinner.strokeWidth = 400;
  await spinner.updateComplete;
  expect(elementStyle(one(spinner, '.ring'))).toContain('stroke-width: 50');
  spinner.strokeWidth = 0;
  await spinner.updateComplete;
  expect(elementStyle(one(spinner, '.ring'))).toContain('stroke-width: 0');
});

test('F03 caps have round, square and flat options', async () => {
  const spinner = await add();
  const cap = () => elementStyle(one(spinner, '.ring'));
  expect(cap()).toContain('--war-spinner-cap: round');
  spinner.strokeCap = 'square';
  await spinner.updateComplete;
  expect(cap()).toContain('--war-spinner-cap: square');
  spinner.strokeCap = 'flat';
  await spinner.updateComplete;
  expect(cap()).toContain('--war-spinner-cap: butt');
  spinner.strokeCap = 'pointy';
  await spinner.updateComplete;
  expect(cap()).toContain('--war-spinner-cap: round');
});

test('F03 very thick strokes keep the ring inside the box', async () => {
  const spinner = await add({ 'stroke-width': '30' });
  const radius = Number(one(spinner, '.arc').getAttribute('r'));
  expect(radius + 30 / 2).toBeLessThanOrEqual(50);
  spinner.strokeWidth = 8;
  await spinner.updateComplete;
  expect(one(spinner, '.arc').getAttribute('r')).toBe('44');
  expect(spinner.getAttribute('role')).toBe('status');
});

// F04 variants
test('F04 every variant has a colour and a matching track', () => {
  const css = styleText();
  for (const variant of ['neutral', 'success', 'warning', 'danger', 'inverse'])
    expect(css).toMatch(
      new RegExp(`:host\\(\\[variant='${variant}'\\]\\) \\{ --war-spinner-variant-color: var\\(--war-color-[a-z-]+\\); --war-spinner-variant-track: color-mix`),
    );
  expect(css).toContain('var(--war-spinner-variant-color, var(--war-color-primary))');
  expect(css).toContain('--war-spinner-variant-track, var(--war-color-border-subtle)');
});

test('F04 variants are themable, unknown ones fall back and meaning never changes', async () => {
  const spinner = await add({ variant: 'danger' });
  expect(spinner.getAttribute('variant')).toBe('danger');
  expect(spinner.getAttribute('role')).toBe('status');
  expect(one(spinner, '.sr-only').textContent).toBe('Loading');
  expect(styleText()).toContain('var(--war-spinner-color,');
  spinner.variant = 'rainbow';
  await spinner.updateComplete;
  expect(spinner.getAttribute('variant')).toBe('primary');
});

// F06 track
test('F06 the track can be hidden and is decorative', async () => {
  const spinner = await add();
  expect(maybe(spinner, '.track')).not.toBeNull();
  expect(one(spinner, '.ring').getAttribute('aria-hidden')).toBe('true');
  spinner.setAttribute('track', 'false');
  await spinner.updateComplete;
  expect(maybe(spinner, '.track')).toBeNull();
  expect(maybe(spinner, '.arc')).not.toBeNull();
});

test('F06 opacity and colour are adjustable and the colour follows the variant by default', async () => {
  const spinner = await add({ 'track-opacity': '0.3' });
  expect(elementStyle(one(spinner, '.track'))).toContain('stroke-opacity: 0.3');
  spinner.trackOpacity = 0;
  await spinner.updateComplete;
  expect(elementStyle(one(spinner, '.track'))).toContain('stroke-opacity: 0');
  spinner.trackOpacity = 5;
  await spinner.updateComplete;
  expect(elementStyle(one(spinner, '.track'))).toContain('stroke-opacity: 1');
  expect(one(spinner, '.stage').getAttribute('style')).not.toContain('--war-spinner-track');
  spinner.trackColor = 'var(--war-color-border)';
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-track:var(--war-color-border)');
  expect(styleText()).toContain('stroke: GrayText');
});

// F07 speed and easing
test('F07 duration is in milliseconds and the default is untouched', async () => {
  const spinner = await add();
  expect(stageStyle(spinner)).not.toContain('--war-spinner-duration');
  spinner.duration = 2500;
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-duration:2500ms');
  spinner.duration = 0;
  await spinner.updateComplete;
  expect(stageStyle(spinner)).not.toContain('--war-spinner-duration');
});

test('F07 speed scales the pace', async () => {
  const spinner = await add({ duration: '1000', speed: '2' });
  expect(stageStyle(spinner)).toContain('--war-spinner-duration:500ms');
  spinner.speed = 0.5;
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-duration:2000ms');
  spinner.duration = undefined;
  spinner.speed = 1000;
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-duration:100ms');
});

test('F07 easing offers linear and steps and reduced motion overrides it', async () => {
  const spinner = await add({ easing: 'steps' });
  const stage = one(spinner, '.stage');
  expect(stageStyle(spinner)).toContain('--war-spinner-easing:steps(12)');
  expect(stage.getAttribute('data-easing')).toBe('steps');
  spinner.easing = 'linear';
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-easing:linear');
  spinner.easing = 'wobble';
  await spinner.updateComplete;
  expect(one(spinner, '.stage').hasAttribute('data-easing')).toBe(false);
  expect(styleText()).toMatch(/prefers-reduced-motion: reduce\) \{ :host\(:not\(\[data-keep-motion\]\)\) \*, :host\(:not\(\[data-keep-motion\]\)\) \*::before, :host\(:not\(\[data-keep-motion\]\)\) \*::after \{ animation: none !important/);
});

// F09 label
test('F09 the label can sit on any side and is the accessible name', async () => {
  const spinner = await add({ label: 'Loading orders', 'label-position': 'bottom' });
  expect(one(spinner, '.label').textContent).toBe('Loading orders');
  expect(maybe(spinner, '.sr-only')).toBeNull();
  expect(spinner.getAttribute('role')).toBe('status');
  for (const side of ['top', 'bottom', 'start', 'end']) {
    spinner.labelPosition = side;
    await spinner.updateComplete;
    expect(one(spinner, '.unit').classList.contains(side)).toBe(true);
    expect(one(spinner, '.label').textContent).toBe('Loading orders');
  }
});

test('F09 gap is configurable and long labels wrap', async () => {
  const spinner = await add({ 'label-position': 'end', 'label-gap': '1rem' });
  expect(spinner.style.getPropertyValue('--war-spinner-gap')).toBe('1rem');
  spinner.labelGap = '12';
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-gap')).toBe('12px');
  spinner.labelGap = undefined;
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-gap')).toBe('');
  expect(styleText()).toMatch(/\.label \{[^}]*overflow-wrap: anywhere/);
  expect(styleText()).toContain('gap: var(--war-spinner-gap, var(--war-space-xs))');
});

test('F09 an empty label shows nothing and progress keeps one accessible name', async () => {
  const empty = await add({ label: '  ', 'label-position': 'top' });
  expect(maybe(empty, '.label')).toBeNull();
  const progress = await add({ determinate: '', value: '40', 'label-position': 'end', label: 'Uploading' });
  expect(progress.getAttribute('aria-label')).toBe('Uploading');
  expect(one(progress, '.label').getAttribute('aria-hidden')).toBe('true');
});

test('F09 without a side the label stays visually hidden and value positions still work', async () => {
  const spinner = await add({ determinate: '', value: '40', 'show-value': '' });
  expect(maybe(spinner, '.label')).toBeNull();
  expect(maybe(spinner, '.value.center')).not.toBeNull();
});

// F10 inline
test('F10 inline mode is 1em, aligned to the baseline and does not grow the line', async () => {
  const spinner = await add({ inline: '' });
  const css = styleText();
  expect(css).toMatch(/:host\(\[inline\]\) \{ --war-spinner-size: 1em; vertical-align: var\(--war-spinner-valign, baseline\); margin-inline: 0\.25em; line-height: 0;/);
  expect(spinner.style.getPropertyValue('--war-spinner-valign')).toBe('');
});

test('F10 vertical alignment is selectable and ignored outside inline mode', async () => {
  const spinner = await add({ inline: '', 'vertical-align': 'middle' });
  expect(spinner.style.getPropertyValue('--war-spinner-valign')).toBe('middle');
  spinner.verticalAlign = 'sideways';
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-valign')).toBe('');
  spinner.verticalAlign = 'text-top';
  spinner.inline = false;
  await spinner.updateComplete;
  expect(spinner.style.getPropertyValue('--war-spinner-valign')).toBe('');
  expect(spinner.getAttribute('role')).toBe('status');
});

// F11 alignment
test('F11 align and fill make the host fill its parent without wrapper markup', async () => {
  const spinner = await add({ align: 'center' });
  const css = styleText();
  expect(css).toMatch(/:host\(\[fill\]\), :host\(\[align\]\) \{ display: flex; flex: 1 1 auto; align-self: stretch; justify-self: stretch;/);
  expect(css).toContain('justify-content: center');
  expect(css).toContain('min-block-size: var(--war-spinner-size)');
  expect(spinner.hasAttribute('align')).toBe(true);
  spinner.removeAttribute('align');
  spinner.fill = true;
  await spinner.updateComplete;
  expect(spinner.hasAttribute('fill')).toBe(true);
});

test('F11 every edge is available with logical properties and unknown values are dropped', async () => {
  const css = styleText();
  expect(css).toContain(":host([align='start']) { justify-content: flex-start; }");
  expect(css).toContain(":host([align='end']) { justify-content: flex-end; }");
  expect(css).toContain(":host([align='top']) { align-items: flex-start; }");
  expect(css).toContain(":host([align='bottom']) { align-items: flex-end; }");
  const spinner = await add({ align: 'diagonal' });
  expect(spinner.hasAttribute('align')).toBe(false);
  expect(spinner.getAttribute('role')).toBe('status');
});

// F05 gradient and multicolour stroke
test('F05 gradient renders editable stops, rotatable angle and unique ids', async () => {
  const first = await add({
    gradient: '',
    'gradient-stops': 'var(--war-color-primary), var(--war-color-danger)',
    'gradient-angle': '45',
  });
  const second = await add({ gradient: '' });
  const grad1 = one(first, 'linearGradient');
  const grad2 = one(second, 'linearGradient');
  expect(grad1.id).not.toBe('');
  expect(grad1.id).not.toBe(grad2.id);
  expect(grad1.getAttribute('gradientTransform')).toBe('rotate(45 50 50)');
  const stops = Array.from(grad1.querySelectorAll('stop'));
  expect(stops.map((s) => s.getAttribute('stop-color'))).toEqual([
    'var(--war-color-primary)',
    'var(--war-color-danger)',
  ]);
  expect(stops.map((s) => s.getAttribute('offset'))).toEqual(['0%', '100%']);
  expect(elementStyle(one(first, '.ring'))).toContain(
    `--war-spinner-arc-stroke: url(#${grad1.id})`,
  );

  first.gradientStops = [
    'var(--war-color-primary)',
    'var(--war-color-success)',
    'var(--war-color-warning)',
  ];
  first.gradientAngle = 135;
  await first.updateComplete;
  expect(one(first, 'linearGradient').getAttribute('gradientTransform')).toBe(
    'rotate(135 50 50)',
  );
  expect(Array.from(first.shadowRoot!.querySelectorAll('stop')).map((s) => s.getAttribute('offset'))).toEqual([
    '0%',
    '50%',
    '100%',
  ]);
});

test('F05 single stop, identical stops and forced-colors mode are handled', async () => {
  const spinner = await add({
    gradient: '',
    'gradient-stops': 'var(--war-color-success)',
  });
  const stops = Array.from(spinner.shadowRoot!.querySelectorAll('stop'));
  expect(stops.length).toBe(2);
  expect(stops.map((s) => s.getAttribute('stop-color'))).toEqual([
    'var(--war-color-success)',
    'var(--war-color-success)',
  ]);
  spinner.gradientStops = 'var(--war-color-warning), var(--war-color-warning)';
  await spinner.updateComplete;
  expect(
    Array.from(spinner.shadowRoot!.querySelectorAll('stop')).map((s) =>
      s.getAttribute('stop-color'),
    ),
  ).toEqual(['var(--war-color-warning)', 'var(--war-color-warning)']);
  expect(styleText()).toMatch(
    /forced-colors: active\) \{[\s\S]*\.ring \.arc, \.ring \.segment\.active \{ stroke: currentColor !important; \}/,
  );
});

// F08 direction and starting phase
test('F08 direction reverses rotation without changing semantics and phase offsets start', async () => {
  const spinner = await add({ direction: 'ccw', phase: '90', duration: '1000' });
  const stage = one(spinner, '.stage');
  expect(stage.getAttribute('data-direction')).toBe('ccw');
  expect(stageStyle(spinner)).toContain('--war-spinner-direction:reverse');
  expect(stageStyle(spinner)).toContain('--war-spinner-delay:-250ms');
  expect(spinner.getAttribute('role')).toBe('status');

  spinner.spinDirection = 'counter-clockwise';
  spinner.phase = 0;
  await spinner.updateComplete;
  expect(stageStyle(spinner)).toContain('--war-spinner-direction:reverse');
  expect(stageStyle(spinner)).not.toContain('--war-spinner-delay');

  spinner.spinDirection = 'sideways';
  await spinner.updateComplete;
  expect(stage.hasAttribute('data-direction')).toBe(false);
  expect(stageStyle(spinner)).not.toContain('--war-spinner-direction');
});

test('F08 syncGroup shares a clock for late-mounted and hidden spinners', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  const first = await add({ 'sync-group': 'grid', duration: '1000' });
  expect(stageStyle(first)).not.toContain('--war-spinner-delay');

  await vi.advanceTimersByTimeAsync(350);
  const late = await add({ 'sync-group': 'grid', duration: '1000' });
  expect(stageStyle(late)).toContain('--war-spinner-delay:-350ms');

  const hidden = await add({
    'sync-group': 'grid',
    duration: '1000',
    active: 'false',
  });
  expect(stageStyle(hidden)).not.toContain('--war-spinner-delay');
  await vi.advanceTimersByTimeAsync(200);
  hidden.active = true;
  await hidden.updateComplete;
  expect(stageStyle(hidden)).toContain('--war-spinner-delay:-550ms');

  first.remove();
  late.remove();
  hidden.remove();
  await vi.advanceTimersByTimeAsync(250);
  const fresh = await add({ 'sync-group': 'grid', duration: '1000' });
  expect(stageStyle(fresh)).not.toContain('--war-spinner-delay');
});

// F12 rotating tips and messages
test('F12 messages rotate at interval, expose currentMessage and emit war-spinner-message-change', async () => {
  vi.useFakeTimers();
  const spinner = await add({
    messages: 'Fetching data|Crunching numbers|Almost ready',
    'message-interval': '2000',
  });
  const events: Array<{ message: string; index: number; previous: string | undefined; total: number }> = [];
  spinner.addEventListener('war-spinner-message-change', (event) => {
    events.push(
      (
        event as CustomEvent<{
          message: string;
          index: number;
          previous: string | undefined;
          total: number;
        }>
      ).detail,
    );
  });

  expect(spinner.currentMessage).toBe('Fetching data');
  const tip = one(spinner, '.tip');
  expect(tip.textContent).toBe('Fetching data');
  expect(tip.getAttribute('role')).toBe('status');
  expect(tip.getAttribute('aria-live')).toBe('polite');

  await vi.advanceTimersByTimeAsync(2000);
  await spinner.updateComplete;
  expect(spinner.currentMessage).toBe('Crunching numbers');
  expect(one(spinner, '.tip').textContent).toBe('Crunching numbers');
  expect(events).toEqual([
    { message: 'Crunching numbers', index: 1, previous: 'Fetching data', total: 3 },
  ]);

  await vi.advanceTimersByTimeAsync(2000);
  await spinner.updateComplete;
  expect(spinner.currentMessage).toBe('Almost ready');
  await vi.advanceTimersByTimeAsync(2000);
  await spinner.updateComplete;
  expect(spinner.currentMessage).toBe('Fetching data');
});

test('F12 single message, empty list, minimum interval and smooth wrap styles', async () => {
  vi.useFakeTimers();
  const single = await add({ messages: 'Only one tip', 'message-interval': '100' });
  const fired: string[] = [];
  single.addEventListener('war-spinner-message-change', () => fired.push('changed'));
  await vi.advanceTimersByTimeAsync(5000);
  expect(single.currentMessage).toBe('Only one tip');
  expect(fired).toEqual([]);

  single.messages = [];
  await single.updateComplete;
  expect(single.currentMessage).toBeUndefined();
  expect(maybe(single, '.tip')).toBeNull();

  // Minimum 1000ms interval protects assistive technology from rapid updates.
  single.messages = ['First', 'Second'];
  await single.updateComplete;
  await vi.advanceTimersByTimeAsync(500);
  expect(single.currentMessage).toBe('First');
  await vi.advanceTimersByTimeAsync(500);
  await single.updateComplete;
  expect(single.currentMessage).toBe('Second');

  const css = styleText();
  expect(css).toMatch(/\.tip \{[^}]*overflow-wrap: anywhere/);
  expect(css).toContain('war-spinner-tip-fade');
});
