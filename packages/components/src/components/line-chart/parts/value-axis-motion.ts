/** A value axis that changes: held and damped domains, their source, motion and speech. */
import { html, nothing } from 'lit';
import { getExtent } from '../../../base/get-extent.js';
import type { Domain } from '../line-chart-core-types.js';
import type { SourcedScene } from '../line-chart-domain-events.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';
import { getAxisDomain } from './value-axis-domain.js';
import { getAxisText } from './value-axis-notes.js';
import { getSpokenValue } from './value-axis-summary.js';

type ValueAxisId = 'y' | 'y2';

/** Shortest time between two spoken domain changes, in milliseconds. */
const SPEECH_GAP = 5000;
/** Time a live region stands before its text arrives. */
const SPEECH_DELAY = 150;
const TICK_DURATION = 300;

/** The domain a damped axis keeps, with the bounds it was computed under. */
const damped = new WeakMap<
  object,
  Partial<Record<ValueAxisId, { bounds: string; min: number; max: number }>>
>();

/** What each chart drew last, to tell what moved its domain. */
const drawn = new WeakMap<
  object,
  {
    data: unknown;
    series: unknown;
    held: unknown;
    options: unknown[];
    domains: string;
  }
>();

const speech = new WeakMap<
  object,
  { text: string; next: string; at: number; isWaiting: boolean }
>();

/** The domain of a value axis, with its held domain and its hysteresis applied. */
export function getChartDomain(
  chart: LineChartHost,
  id: ValueAxisId,
  values: readonly number[],
  count: number,
): Domain {
  const options = (id === 'y2' ? chart.y2Axis : chart.yAxis) ?? {};
  // The height of the last draw; none before the first.
  const height = chart.plotBox.height || undefined;
  const get = (axis: WarLineChartYAxis) =>
    getAxisDomain(values, axis, count, chart, height);
  let states = damped.get(chart);
  if (!states) damped.set(chart, (states = {}));
  const held = id === 'y' ? chart.domainHeld : chart.domain2Held;
  if (held) {
    delete states[id];
    return get({ ...options, min: held[0], max: held[1] });
  }
  const natural = get(options);
  const share = options.domainHysteresis;
  if (!share || options.type === 'log' || !values.length) return natural;
  const bounds = `${options.min}|${options.max}|${options.type}`;
  const before = states[id];
  let { min, max } = natural;
  if (before?.bounds === bounds) {
    const [low, high] = getExtent(values);
    const band = share * (before.max - before.min);
    // The data left the domain, or left more than the band free: follow it.
    if (low >= before.min && low <= before.min + band) min = before.min;
    if (high <= before.max && high >= before.max - band) max = before.max;
  }
  states[id] = { bounds, min, max };
  return min === natural.min && max === natural.max
    ? natural
    : get({ ...options, min, max });
}

/** What moved the domain since the last draw. */
function getDomainSource(
  chart: LineChartHost,
  before: ReturnType<typeof drawn.get>,
): 'data' | 'user' | 'api' {
  if (!before) return chart.domainHeld ? 'api' : 'data';
  if (before.held !== chart.domainHeld) return 'api';
  if (before.data !== chart.data || before.series !== chart.series)
    return 'data';
  return before.options[0] !== chart.yAxis || before.options[1] !== chart.y2Axis
    ? 'api'
    : 'user';
}

/** Speaks the new domains, at most once in five seconds. */
function handleDomainSpeech(chart: LineChartHost, scene: LineScene): void {
  const text = (
    [
      [scene.domain, chart.yAxis, 'lineChartAxisY'],
      [scene.domain2, chart.y2Axis, 'lineChartAxisY2'],
    ] as const
  )
    .flatMap(([domain, axis, name]) => {
      if (!domain) return [];
      const [min, max] = [domain.min, domain.max].map((value) =>
        getSpokenValue(chart, value, 0, domain, axis?.labels),
      );
      const values = {
        axis: chart.localize.message(name),
        min: min!,
        max: max!,
      };
      return [getAxisText(chart, 'lineChartDomain', values)];
    })
    .join(' ');
  let state = speech.get(chart);
  if (!state)
    speech.set(
      chart,
      (state = { text: '', next: '', at: -SPEECH_GAP, isWaiting: false }),
    );
  state.next = text;
  if (state.isWaiting) return;
  const waiting = state;
  waiting.isWaiting = true;
  // Never in the same draw: a region that arrives already filled is not spoken.
  const wait = Math.max(SPEECH_DELAY, waiting.at + SPEECH_GAP - Date.now());
  setTimeout(() => {
    Object.assign(waiting, {
      text: waiting.next,
      at: Date.now(),
      isWaiting: false,
    });
    chart.requestUpdate();
  }, wait);
}

/** Where each value tick label is drawn, by axis and text. */
function getTickPlaces(chart: LineChartHost): [string, SVGElement, number][] {
  const labels = chart.shadowRoot?.querySelectorAll<SVGElement>(
    '.axis-y text, .axis-y2 text',
  );
  return [...(labels ?? [])].map((label) => [
    `${label.parentElement?.getAttribute('class')}|${label.textContent}`,
    label,
    Number(label.getAttribute('y')),
  ]);
}

/** Moves the tick labels from where they were and fades in the new ones. */
function handleTickMotion(chart: LineChartHost): void {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return;
  // The DOM still holds the last draw: this runs while the next one is built.
  const before = new Map(getTickPlaces(chart).map(([key, , y]) => [key, y]));
  void chart.updateComplete.then(() => {
    for (const [key, label, y] of getTickPlaces(chart)) {
      const from = before.get(key);
      if (from === y) continue;
      label.animate?.(
        [
          {
            translate: `0 ${(from ?? y) - y}px`,
            opacity: from === undefined ? 0 : 1,
          },
          { translate: '0 0', opacity: 1 },
        ],
        { duration: TICK_DURATION, easing: 'ease-out' },
      );
    }
  });
}

/** Tells the scene what moved its domain, and animates and speaks the change. */
export function handleAxisMotion(scene: SourcedScene): void {
  const { chart, domain, domain2, cats } = scene;
  if (!cats.length) return;
  const before = drawn.get(chart);
  const now = {
    data: chart.data,
    series: chart.series,
    held: chart.domainHeld,
    options: [chart.yAxis, chart.y2Axis],
    domains: [domain, domain2].map((d) => d && `${d.min}|${d.max}`).join(),
  };
  drawn.set(chart, now);
  scene.source = getDomainSource(chart, before);
  if (!before || before.domains === now.domains) return;
  const axes = [chart.yAxis, chart.y2Axis];
  if (axes.some((axis) => axis?.animate)) handleTickMotion(chart);
  const isDamped = axes.some((axis) => axis?.animate || axis?.domainHysteresis);
  if (isDamped || chart.domainHeld || chart.domain2Held || before.held)
    handleDomainSpeech(chart, scene);
}

/** The polite status that says a new domain, empty until there is one. */
export function renderDomainStatus(chart: LineChartHost) {
  const isListening =
    chart.domainHeld ||
    chart.domain2Held ||
    [chart.yAxis, chart.y2Axis].some(
      (axis) => axis?.animate || axis?.domainHysteresis,
    );
  const state = speech.get(chart);
  return isListening || state
    ? html`<div class="sr-only axis-status" role="status" aria-live="polite">
        ${state?.text}
      </div>`
    : nothing;
}
