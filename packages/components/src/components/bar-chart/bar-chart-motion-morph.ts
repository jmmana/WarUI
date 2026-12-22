// Morphs between series types, domains and views.
import { barPoly, markerPoly, morphing, type MorphShape } from './bar-chart-morph.js';
import { getDirection, getSeriesLabel, getSeriesColor } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { getZoomOptions } from './bar-chart-hosts-view.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Motion of a drill swap: `drilldown.transition` sets the enter motion of the new level. */
export function getDrillMotion(chart: BarChartHost) {
  const t = chart.drilldown?.transition;
  const move = chart.driller.move;
  if (!move || !t || chart.animation === false) return undefined;
  if (t.enabled === false || t.type === 'none') return false as const;
  const type = t.type ?? 'expand';
  const enter: 'grow' | 'fade' | 'slide' =
    move === 'up' && type === 'expand'
      ? 'fade'
      : type === 'expand'
        ? 'grow'
        : type;
  return {
    ...chart.animation,
    enter,
    duration: t.duration ?? chart.animation?.duration,
    easing: t.easing ?? chart.animation?.easing,
    stagger: t.stagger ?? chart.animation?.stagger,
  };
}

/** Motion of a render caused by zooming: `zoom.animation` overrides the update timing. */
export function getZoomMotion(chart: BarChartHost) {
  const own = getZoomOptions(chart)?.animation;
  if (!chart.zoomJump || !own || !chart.animation) return chart.animation;
  return {
    ...chart.animation,
    updateDuration: own.duration ?? chart.animation.updateDuration,
    easing: own.easing ?? chart.animation.easing,
  };
}

/** Starts the morph or crossfade for series whose `type` changed. */
export function applyMorph(chart: BarChartHost): void {
  const now = (chart.series ?? []).map((item) => item.type ?? 'bar');
  const before = chart.typesNow;
  chart.typesNow = now;
  if (!before) return;
  const changed = (chart.series ?? []).flatMap((_, i) =>
    (before[i] ?? 'bar') !== now[i] ? [i] : [],
  );
  if (!changed.length) return;
  const options = chart.animation;
  const done = () => {
    chart.removeAttribute('data-morphing');
    chart.emit('animation-end', {
      kind: 'morph',
      series: changed.map((i) => getSeriesLabel(chart, i)),
    });
  };
  const svgRoot = chart.renderRoot.querySelector('svg');
  const ms = options === false ? 0 : (options?.duration ?? 400);
  const reduced =
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
    true;
  if (!svgRoot || ms === 0 || reduced || chart.noAnimation) {
    chart.morph.cancel();
    done();
    return;
  }
  const bars = morphing(before, now);
  if (options && options.morph === false) {
    applyOpacityMorph(chart, ms, done);
    return;
  }
  if (!bars.length) {
    applyOverlayCrossfade(chart, ms, done);
    return;
  }
  applyShapeMorph(chart, svgRoot, bars, now, ms, done);
}

/** Applies the opacity morph of the chart. */
export function applyOpacityMorph(chart: BarChartHost, ms: number, done: () => void): void {
    chart.morph.cancel();
    const targets = [...chart.renderRoot.querySelectorAll('.bar, .overlays')];
    const runs = targets
      .map((node) =>
        chart.motion.play(node, [{ opacity: 0 }, { opacity: 1 }], {
          duration: ms,
          easing: 'ease-out',
        }),
      )
      .filter((run): run is Animation => Boolean(run));
    void Promise.all(
      runs.map((run) => run.finished.catch(() => undefined)),
    ).then(done);
    if (!runs.length) done();
}

/** Applies the overlay crossfade of the chart. */
export function applyOverlayCrossfade(chart: BarChartHost, ms: number, done: () => void): void {
    // line, area and scatter change into each other: a crossfade of the overlays.
    const run = chart.renderRoot.querySelector('.overlays');
    const played =
      run &&
      chart.motion.play(run, [{ opacity: 0 }, { opacity: 1 }], {
        duration: ms,
      });
    if (played) void played.finished.catch(() => undefined).then(done);
    else done();
}

/** Applies the shape morph of the chart. */
export function applyShapeMorph(chart: BarChartHost, svgRoot: SVGSVGElement, bars: number[], now: string[], ms: number, done: () => void): void {
  const horizontal = getDirection(chart) === 'horizontal';
  const shapes: MorphShape[] = chart.shapes
    .filter((shape) => bars.includes(shape.series))
    .map((shape) => ({
      key: `${getRawCategory(chart, shape.category)}|${shape.series}`,
      x: shape.x,
      y: shape.y,
      width: shape.width,
      height: shape.height,
      value: shape.value,
      color: getSeriesColor(chart, shape.series),
    }));
  const forward = (shape: MorphShape) =>
    now[Number(shape.key.split('|').at(-1))] !== 'bar';
  chart.setAttribute('data-morphing', '');
  chart.morph.run(
    svgRoot,
    shapes,
    (shape) =>
      forward(shape) ? barPoly(shape) : markerPoly(shape, horizontal),
    (shape) =>
      forward(shape) ? markerPoly(shape, horizontal) : barPoly(shape),
    (progress) => chart.motion.tween(ms, progress),
    () => {
      done();
      const overlays = chart.renderRoot.querySelector('.overlays');
      if (overlays)
        chart.motion.play(overlays, [{ opacity: 0 }, { opacity: 1 }], {
          duration: ms / 2,
        });
    },
  );
}

/** Bars and tick labels ease from the old domain to the new one. */
export function applyDomainTransition(chart: BarChartHost): void {
  const job = chart.domainAnim;
  chart.domainAnim = undefined;
  if (!job || !Number.isFinite(job.ratio) || job.ratio === 1) return;
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return;
  const origin = job.horizontal ? `${job.origin}px 0` : `0 ${job.origin}px`;
  const from = job.horizontal
    ? `scale(${job.ratio}, 1)`
    : `scale(1, ${job.ratio})`;
  for (const bar of chart.shadowRoot?.querySelectorAll('.bar') ?? [])
    chart.motion.play(
      bar,
      [
        { transform: from, transformOrigin: origin },
        { transform: 'none', transformOrigin: origin },
      ],
      { duration: job.ms, easing: 'ease-out' },
    );
  for (const tick of chart.shadowRoot?.querySelectorAll('.value-tick') ?? [])
    chart.motion.play(tick, [{ opacity: 0 }, { opacity: 1 }], {
      duration: job.ms,
    });
}
