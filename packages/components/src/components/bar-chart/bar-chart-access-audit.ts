import { computeContrast } from './bar-chart-access-contrast.js';

import type { WarBarChartAuditResult } from './bar-chart-access.js';
import type { AccessController } from './bar-chart-access.js';

/** Announces data changes and checks contrast. Called after renders. */
export function syncAccessState(c: AccessController): void {
  const { contrastCheck } = c.options;
  const announceUpdates =
    c.options.announceUpdates ??
    (c.options.announceChanges
      ? { debounceMs: c.options.announceDebounce }
      : undefined);
  const announcementFormatter =
    c.options.announcementFormatter ?? c.options.announceFormatter;
  const bars = c.host.barList();
  const data = JSON.stringify(bars.map((b) => [b.category, b.series, b.value]));
  if (c.data && data !== c.data && announceUpdates) {
    clearTimeout(c.announceTimer);
    c.announceTimer = setTimeout(
      () => {
        const now = c.host.barList();
        const change = {
          categories: new Set(now.map((b) => b.category)).size,
          series: new Set(now.map((b) => b.series)).size,
        };
        const text =
          announcementFormatter?.(change) ??
          `${c.host.label} updated: ${change.categories} categories, ${change.series} series`;
        c.host.say(text);
        c.host.emit('announce', { text });
      },
      (announceUpdates === true
        ? c.options.announceDebounce
        : (announceUpdates.debounceMs ?? c.options.announceDebounce)) ?? 500,
    );
  }
  c.data = data;
  if (contrastCheck) {
    const failing = c.contrasts().filter((c) => c.ratio < 3);
    const key = JSON.stringify(failing);
    if (failing.length && key !== c.warned)
      c.host.emit('contrast-warning', { failing });
    c.warned = key;
  }
}

/** Gets the first painted background behind the chart. */
export function getBackgroundColor(c: AccessController): string {
  let node: Element | null = c.host;
  while (node) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && !/(, 0\)|transparent)/.test(color)) return color;
    node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host;
  }
  // An unpainted page is white.
  return getComputedStyle(c.host).getPropertyValue('--war-color-surface');
}

/** Contrast of each distinct bar color against the background. */
export function computeBarContrasts(
  c: AccessController,
): { color: string; ratio: number }[] {
  const background = c.background();
  const colors = new Set(
    [...c.host.renderRoot.querySelectorAll('.bar')].map(
      (bar) => getComputedStyle(bar).fill,
    ),
  );
  return [...colors].flatMap((color) => {
    const ratio = computeContrast(color, background);
    return ratio === undefined
      ? []
      : [{ color, ratio: Math.round(ratio * 100) / 100 }];
  });
}

/** Creates one audit row; an undefined verdict is left for a manual check. */
function createAuditResult(
  criterion: string,
  title: string,
  ok: boolean | undefined,
  detail: string,
): WarBarChartAuditResult {
  return {
    criterion,
    title,
    status: ok === undefined ? 'manual' : ok ? 'pass' : 'fail',
    detail: ok === false ? detail : '',
  };
}

/** What can be checked from the page; the rest is marked `manual`. */
export function getAccessAudit(c: AccessController): WarBarChartAuditResult[] {
  const root = c.host.renderRoot;
  const bars = [...root.querySelectorAll('.bar')];
  const ratios = c.contrasts();
  const results = [
    createAuditResult(
      '1.1.1',
      'Text alternative',
      Boolean(c.host.label) && bars.every((b) => b.getAttribute('aria-label')),
      'Set `label` and keep bar labels.',
    ),
    createAuditResult(
      '1.3.1',
      'Data table alternative',
      c.host.showDataTable || c.host.tableToggle,
      'Set `showDataTable` or `tableToggle`.',
    ),
    createAuditResult(
      '1.4.11',
      'Non-text contrast 3:1',
      ratios.length ? ratios.every((c) => c.ratio >= 3) : undefined,
      'Use darker or lighter series colors.',
    ),
    createAuditResult(
      '1.4.13',
      'Content on hover or focus',
      undefined,
      'Check that the tooltip can be dismissed and hovered.',
    ),
    createAuditResult(
      '2.1.1',
      'Keyboard access',
      bars.some((b) => b.getAttribute('tabindex') === '0'),
      'No bar can be reached with Tab.',
    ),
    createAuditResult(
      '2.4.11',
      'Focus not obscured',
      undefined,
      'Check sticky page headers by hand.',
    ),
  ];
  c.host.emit('audit-result', { results });
  return results;
}
