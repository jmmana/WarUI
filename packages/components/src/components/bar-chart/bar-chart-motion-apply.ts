// Enter, exit and label motion of the bars.
import { countAt, exitFrames, type ExitType } from './bar-chart-motion.js';
import { type BarShape } from './bar-chart-layout.js';
import { getDirection, formatSeries } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import type { ExitMotionPlan } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Returns the shape key of the chart. */
export function getShapeKey(chart: BarChartHost, shape: BarShape): string {
  return `${getRawCategory(chart, shape.category)}|${shape.series}`;
}

/** Returns the motion duration of the chart. */
export function getMotionDuration(chart: BarChartHost, fallback = 400): number {
  return chart.animation === false
    ? 0
    : (chart.animation?.duration ?? fallback);
}

/** Exit, sign-change and label motion that needs the previous render. */
export function applyMotion(chart: BarChartHost): void {
  const anim = chart.animation || undefined;
  const exit =
    anim?.exit?.type && anim.exit.type !== 'none'
      ? anim.exit.type
      : undefined;
  const slide = anim?.stream?.shift === 'slide';
  const update =
    anim && typeof anim.update === 'object' ? anim.update : undefined;
  const through = update?.signChange === 'through-zero';
  const horizontal = getDirection(chart) === 'horizontal';
  const dur = anim?.exit?.duration ?? getMotionDuration(chart);
  const tooMany = chart.shapes.length > (anim?.threshold ?? 300);
  const svgRoot = chart.renderRoot.querySelector('svg[part=svg]');
  const isNeeded = Boolean(exit || slide || through) && !tooMany;
  if (isNeeded && svgRoot)
    applyExitClones(chart, svgRoot, { exit, slide, through, horizontal, dur });
  chart.barClones.clear();
  if (isNeeded && svgRoot)
    for (const shape of chart.shapes) {
      const node = chart.renderRoot.querySelector(
        `path.bar[data-id="${shape.id}"]`,
      );
      if (node)
        chart.barClones.set(getShapeKey(chart, shape), {
          node: node as SVGElement,
          shape,
        });
    }
  applyLabelMotion(chart);
}

/** Applies the exit clones of the chart. */
export function applyExitClones(chart: BarChartHost, svgRoot: Element, motion: ExitMotionPlan): void {
  const { exit, slide, through } = motion;
    const current = new Map(chart.shapes.map((s) => [getShapeKey(chart, s), s]));
    for (const [key, { node, shape }] of chart.barClones) {
      const now = current.get(key);
      const crossed =
        through &&
        now &&
        shape.value !== 0 &&
        now.value !== 0 &&
        Math.sign(shape.value) !== Math.sign(now.value);
      if (now && !crossed) continue;
      const type: ExitType = crossed
        ? 'shrink'
        : slide
          ? 'slide'
          : (exit as ExitType);
      applyExitClone(chart, svgRoot, motion, node, shape, type, crossed, now);
    }
}

/** Applies the exit clone of the chart. */
export function applyExitClone(chart: BarChartHost, svgRoot: Element, motion: ExitMotionPlan, node: SVGElement, shape: BarShape, type: ExitType, crossed: unknown, now: BarShape | undefined): void {
  const { horizontal, dur } = motion;
      const ghost = node.cloneNode(true) as SVGElement;
      ghost.removeAttribute('data-id');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.classList.add('exiting');
      ghost.style.setProperty('--war-bar-motion', 'none');
      ghost.style.setProperty('--war-bar-update', 'none');
      svgRoot.append(ghost);
      const shift = (horizontal ? shape.height : shape.width) * 1.5;
      const half = crossed ? dur / 2 : dur;
      const run = chart.motion.play(
        ghost,
        exitFrames(type, horizontal, shift),
        {
          duration: half,
          fill: 'forwards',
        },
      );
      if (run) run.onfinish = () => ghost.remove();
      else ghost.remove();
      if (crossed && now) {
        const fresh = chart.renderRoot.querySelector(
          `path.bar[data-id="${now.id}"]`,
        );
        if (fresh)
          chart.motion.play(
            fresh,
            exitFrames('shrink', horizontal).reverse(),
            {
              duration: half,
              delay: half,
              fill: 'backwards',
            },
          );
      }
}

/** Applies the label motion of the chart. */
export function applyLabelMotion(chart: BarChartHost): void {
  const labels = chart.dataLabels;
  const mode =
    labels?.animate ?? (labels?.animation?.countUp ? 'count' : 'none');
  const seen = new Map<string, { value: number; x: number; y: number }>();
  const nodes = [
    ...chart.renderRoot.querySelectorAll<SVGTextElement>(
      'text.value-label[data-shape]',
    ),
  ];
  for (const node of nodes) {
    const id = node.getAttribute('data-shape')!;
    const value = Number(node.getAttribute('data-value'));
    const x = Number(node.getAttribute('x'));
    const y = Number(node.getAttribute('y'));
    seen.set(id, { value, x, y });
    const before = chart.labelMemory.get(id);
    if (!before || mode === 'none') continue;
    const ms = labels?.animation?.duration ?? getMotionDuration(chart);
    if (mode === 'count' && before.value !== value) {
      const final = node.textContent;
      const tspan = node.querySelector('tspan');
      const series = chart.shapes.find((sh) => sh.id === id)?.series;
      if (
        !tspan ||
        node.querySelectorAll('tspan').length !== 1 ||
        final !== formatSeries(chart, series, value)
      )
        continue;
      const text = [...tspan.childNodes].find((n) => n.nodeType === 3);
      if (!text) continue;
      chart.motion.tween(ms, (t) => {
        // Only the text node changes, so Lit keeps its markers.
        text.nodeValue =
          t >= 1
            ? final
            : formatSeries(chart, series, countAt(before.value, value, t));
      });
    } else if (mode === 'position' && (before.x !== x || before.y !== y))
      chart.motion.play(
        node,
        [
          { transform: `translate(${before.x - x}px, ${before.y - y}px)` },
          { transform: 'none' },
        ],
        { duration: ms, easing: 'ease-out' },
      );
  }
  chart.labelMemory = seen;
}

/** Returns the focused shape of the chart. */
export function getFocusedShape(chart: BarChartHost) {
  return chart.matches(':focus-within')
    ? chart.shapes.find((s) => s.id === chart.active)
    : undefined;
}

/** Returns the animations of the chart. */
export function getAnimations(chart: BarChartHost): Animation[] {
  return (
    chart.renderRoot.querySelector('svg')?.getAnimations?.({
      subtree: true,
    }) ?? []
  );
}
