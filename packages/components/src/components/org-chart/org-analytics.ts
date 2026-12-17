import { css } from 'lit';
import { chainOf, pathBetween, type WarOrgChartNode } from './org-tree.js';
import type { WarOrgChartRelations, WarOrgChartStats, WarOrgChartSummaryItem, WarOrgChartUsage, WarOrgChartDiff } from './org-types.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Executes getStats for WarOrgChart. */
export function getStats(host: OrgChartHost): WarOrgChartStats {
  const nodes = [...host.tree.nodes.values()];
  const managers = nodes.filter((n) => n.children.length);
  return {
    nodes: nodes.length,
    roots: host.tree.roots.length,
    leaves: nodes.length - managers.length,
    levels: Math.max(0, ...nodes.map((n) => n.depth + 1)),
    vacant: nodes.filter((n) => n.vacant).length,
    averageSpan: managers.length
      ? Math.round(
          (managers.reduce((s, n) => s + n.children.length, 0) /
            managers.length) *
            10,
        ) / 10
      : 0,
    largestSpan: Math.max(0, ...managers.map((n) => n.children.length)),
  };
}

/** Executes getLayers for WarOrgChart. */
export function getLayers(host: OrgChartHost): { level: number; count: number; averageSpan: number }[] {
  const levels = new Map<number, WarOrgChartNode[]>();
  for (const n of host.tree.nodes.values())
    levels.set(n.depth, [...(levels.get(n.depth) ?? []), n]);
  return [...levels]
    .sort((a, b) => a[0] - b[0])
    .map(([level, list]) => ({
      level: level + 1,
      count: list.length,
      averageSpan:
        Math.round(
          (list.reduce((s, n) => s + n.children.length, 0) / list.length) *
            10,
        ) / 10,
    }));
}

/** Executes getSpanIssues for WarOrgChart. */
export function getSpanIssues(host: OrgChartHost): { key: string; span: number; kind: 'wide' | 'narrow' }[] {
  type Issue = { key: string; span: number; kind: 'wide' | 'narrow' };
  const [min, max] = host.spanLimits ?? [0, Infinity];
  return [...host.tree.nodes.values()]
    .filter((n) => n.children.length && n.key !== '__root__')
    .flatMap((n): Issue[] =>
      n.children.length > max
        ? [{ key: n.key, span: n.children.length, kind: 'wide' as const }]
        : n.children.length < min
          ? [{ key: n.key, span: n.children.length, kind: 'narrow' as const }]
          : [],
    );
}

/** Executes relations for WarOrgChart. */
export function relations(host: OrgChartHost, key: string): WarOrgChartRelations {
  const node = host.node(key);
  const manager = node?.parent;
  const parent = manager === undefined ? undefined : host.node(manager);
  return {
    manager,
    peers: (parent?.children ?? host.tree.roots)
      .filter((n) => n.key !== key)
      .map((n) => n.key),
    reports: node?.children.map((n) => n.key) ?? [],
    chain: chainOf(host.tree, key).slice(1),
  };
}

/** Executes tracePath for WarOrgChart. */
export function tracePath(host: OrgChartHost, from: string, to: string): string[] {
  return pathBetween(host.tree, from, to);
}

/** Executes getDiff for WarOrgChart. */
export function getDiff(host: OrgChartHost): WarOrgChartDiff {
  const before = host.compareData ? host.compareTree() : undefined;
  const now = host.tree.nodes;
  if (!before) return { added: [], removed: [], moved: [] };
  return {
    added: [...now.keys()].filter((k) => !before.nodes.has(k)),
    removed: [...before.nodes.keys()].filter((k) => !now.has(k)),
    moved: [...now.values()]
      .filter((n) => before.nodes.has(n.key))
      .filter((n) => before.nodes.get(n.key)!.parent !== n.parent)
      .map((n) => n.key),
  };
}

/** Executes getUsage for WarOrgChart. */
export function getUsage(host: OrgChartHost): WarOrgChartUsage {
  return { ...host.usage };
}

/** Executes getSuccessionGaps for WarOrgChart. */
export function getSuccessionGaps(host: OrgChartHost): string[] {
  if (!host.successors) return [];
  return [...host.tree.nodes.values()]
    .filter(
      (n) =>
        n.key !== '__root__' &&
        !n.vacant &&
        host.reportsOf(n).length > 0 &&
        !(host.successors![n.key] ?? []).length,
    )
    .map((n) => n.key);
}

/** Executes getSummary for WarOrgChart. */
export function getSummary(host: OrgChartHost): Record<WarOrgChartSummaryItem, number> {
  const stats = host.getStats();
  return {
    people: stats.nodes - stats.vacant,
    vacant: stats.vacant,
    levels: stats.levels,
    span: stats.largestSpan,
  };
}

/** Executes exportChartTokens for WarOrgChart. */
export function exportChartTokens(host: OrgChartHost, format: 'object' | 'css' = 'object',): string | Record<string, string> {
  const names = [
    '--war-color-surface',
    '--war-color-on-surface',
    '--war-color-border',
    '--war-color-primary',
    '--war-color-success',
    '--war-color-warning',
    '--war-color-danger',
    ...Array.from({ length: 12 }, (_, i) => `--war-chart-color-${i + 1}`),
  ];
  const style = getComputedStyle(host);
  const tokens = Object.fromEntries(
    names.map((n) => [n, style.getPropertyValue(n).trim()]),
  );
  return format === 'css'
    ? `:root {\n${Object.entries(tokens)
        .filter(([, v]) => v)
        .map(([k, v]) => `  ${k}: ${v};`)
        .join('\n')}\n}`
    : tokens;
}
