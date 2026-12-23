import { constrainSize, autoPlace } from './layout-normalize.js';
import type { DashboardPanelDefinition, DashboardNormalizeOptions, DashboardNormalizedPanel, DashboardDefinitionIssue } from './panel-definition-types.js';

/** Drops definitions without id and resolves duplicate ids by the chosen mode. */
function acceptDefinitions(
  defs: readonly DashboardPanelDefinition[],
  mode: NonNullable<DashboardNormalizeOptions['duplicates']>,
  issues: DashboardDefinitionIssue[],
): DashboardPanelDefinition[] {
  const seen = new Map<string, number>();
  const accepted: DashboardPanelDefinition[] = [];
  defs.forEach((d, index) => {
    let id = d.id;
    if (!id) {
      issues.push({
        id: `#${index}`,
        code: 'missing-id',
        message: `Definition at index ${index} has no id and was skipped.`,
      });
      return;
    }
    if (seen.has(id)) {
      if (mode !== 'rename') {
        issues.push({
          id,
          code: 'duplicate-id',
          message:
            mode === 'reject'
              ? `Duplicate id "${id}" rejected.`
              : `Duplicate id "${id}" ignored, first definition wins.`,
        });
        return;
      }
      let n = (seen.get(id) ?? 1) + 1;
      while (seen.has(`${id}-${n}`)) n++;
      seen.set(id, n);
      const renamed = `${id}-${n}`;
      issues.push({
        id,
        code: 'duplicate-id',
        message: `Duplicate id "${id}" renamed to "${renamed}".`,
      });
      id = renamed;
    }
    seen.set(id, 1);
    accepted.push({ ...d, id });
  });
  return accepted;
}

/** Reports accepted definitions whose type is not registered. */
function reportUnknownTypes(
  accepted: readonly DashboardPanelDefinition[],
  options: DashboardNormalizeOptions,
  issues: DashboardDefinitionIssue[],
): void {
  for (const d of accepted) {
    if (d.type && options.knownTypes && !options.knownTypes.includes(d.type)) {
      issues.push({
        id: d.id,
        code: 'unknown-type',
        message: `Type "${d.type}" is not registered.`,
      });
    }
  }
}

type ClampedSize = { w: number; h: number };

/** Floors a requested size to at least 1 and clamps it to the constraints, reporting changes. */
function clampDefinitionSize(
  d: DashboardPanelDefinition,
  options: DashboardNormalizeOptions,
  issues: DashboardDefinitionIssue[],
): ClampedSize {
  const w =
    Number.isFinite(d.w) && (d.w as number) >= 1 ? Math.floor(d.w as number) : 1;
  const h =
    Number.isFinite(d.h) && (d.h as number) >= 1 ? Math.floor(d.h as number) : 1;
  if (d.w === undefined || d.h === undefined || w !== d.w || h !== d.h) {
    if (d.w !== undefined || d.h !== undefined)
      issues.push({
        id: d.id,
        code: 'invalid-size',
        message: `Size ${String(d.w)}x${String(d.h)} replaced by ${w}x${h}.`,
      });
  }
  const c = constrainSize(
    {
      id: d.id,
      x: 0,
      y: 0,
      w,
      h,
      minW: d.minW,
      maxW: d.maxW,
      minH: d.minH,
      maxH: d.maxH,
    },
    w,
    h,
    options.columns,
    'clamp',
  );
  if (c.violations.length > 0)
    issues.push({
      id: d.id,
      code: 'constrained',
      message: `Size clamped to ${c.w}x${c.h}.`,
    });
  return { w: c.w, h: c.h };
}

/** Builds the placement input of one definition, auto-placing it when its position is unusable. */
function placeDefinition(
  d: DashboardPanelDefinition,
  options: DashboardNormalizeOptions,
  issues: DashboardDefinitionIssue[],
) {
  const c = clampDefinitionSize(d, options, issues);
  const explicit = d.x !== undefined && d.y !== undefined;
  if (
    explicit &&
    ((d.x as number) < 0 ||
      (d.x as number) + c.w > options.columns ||
      (d.y as number) < 0)
  ) {
    issues.push({
      id: d.id,
      code: 'out-of-range',
      message: `Position ${d.x},${d.y} is outside the ${options.columns}-column grid; auto-placed.`,
    });
    return { id: d.id, w: c.w, h: c.h };
  }
  if (!explicit)
    issues.push({
      id: d.id,
      code: 'auto-placed',
      message: 'No position given; placed automatically.',
    });
  return explicit
    ? { id: d.id, w: c.w, h: c.h, x: d.x as number, y: d.y as number }
    : { id: d.id, w: c.w, h: c.h };
}

/** F02, F03, F04, F05, F24: validates definitions and returns placed panels plus a report. */
export function dashboardNormalizeDefinitions(
  defs: readonly DashboardPanelDefinition[],
  options: DashboardNormalizeOptions,
): { panels: DashboardNormalizedPanel[]; issues: DashboardDefinitionIssue[] } {
  const issues: DashboardDefinitionIssue[] = [];
  const accepted = acceptDefinitions(defs, options.duplicates ?? 'rename', issues);
  reportUnknownTypes(accepted, options, issues);
  const placedInput = accepted.map((d) => placeDefinition(d, options, issues));
  const placed = autoPlace(placedInput, options.columns, 'dense');
  const byId = new Map(accepted.map((d) => [d.id, d]));
  const panels = placed.map((p) => {
    const def = byId.get(p.id) as DashboardPanelDefinition;
    const out: DashboardNormalizedPanel = {
      id: p.id,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      def,
    };
    for (const k of ['minW', 'maxW', 'minH', 'maxH'] as const)
      if (def[k] !== undefined) out[k] = def[k];
    return out;
  });
  return { panels, issues };
}
