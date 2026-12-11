import type { WarStepperHarness } from './stepper-testing.js';

/* STEP-A07-F21: slot contracts and isolated template rendering. */
export const warStepperSlotContracts = {
  label: ['id', 'label', 'index', 'status'],
  indicator: ['id', 'index', 'status', 'active'],
  connector: ['index', 'status'],
  content: ['id', 'label', 'index'],
  actionBar: ['active', 'count', 'canBack', 'canNext'],
  headerItem: ['id', 'label', 'index', 'status', 'active'],
} as const;
export type WarStepperSlotName = keyof typeof warStepperSlotContracts;
export interface WarStepperSlotResult { output: string; fallback: boolean; warnings: string[]; error?: string }

/** Renders a `{{field}}` template as text; errors fall back to the default and never leak to other slots. */
export function warStepperRenderSlotTemplate(
  slot: WarStepperSlotName,
  template: string | ((context: Record<string, unknown>) => string),
  context: Record<string, unknown>,
  fallback: string,
  options: { devWarnings?: boolean } = {},
): WarStepperSlotResult {
  const known = warStepperSlotContracts[slot] as readonly string[];
  const warnings: string[] = [];
  try {
    const text = typeof template === 'function'
      ? template(context)
      : template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_m, field: string) => {
          if (!known.includes(field)) {
            if (options.devWarnings) warnings.push(`Unknown ${slot} context field "${field}"`);
            return '';
          }
          return String(context[field] as string | number | boolean | undefined ?? '');
        });
    return { output: text, fallback: false, warnings };
  } catch (error) {
    return { output: fallback, fallback: true, warnings, error: error instanceof Error ? error.message : String(error) };
  }
}

/* STEP-A14-F14: visual regression diff with threshold and explicit approval. */
export const warStepperBaselineIds = ['default', 'active', 'completed', 'error', 'optional', 'disabled', 'horizontal', 'vertical'] as const;
export const warStepperVisualThreshold = 0.01;
export function warStepperPixelDiff(
  baseline: ArrayLike<number>,
  live: ArrayLike<number>,
  threshold = warStepperVisualThreshold,
): { changed: number; total: number; percent: number; failing: boolean } {
  const total = Math.max(baseline.length, live.length) / 4;
  let changed = 0;
  for (let i = 0; i < Math.max(baseline.length, live.length); i += 4) {
    for (let c = 0; c < 4; c++) if ((baseline[i + c] ?? -1) !== (live[i + c] ?? -2)) { changed++; break; }
  }
  const ratio = total === 0 ? 0 : changed / total;
  return { changed, total, percent: Math.round(ratio * 10000) / 100, failing: ratio > threshold };
}
export function warStepperApproveBaseline(
  baselines: Readonly<Record<string, ArrayLike<number>>>,
  id: string,
  next: ArrayLike<number>,
  approved: boolean,
): Record<string, ArrayLike<number>> {
  if (!approved) throw new Error(`Baseline "${id}" update requires explicit approval`);
  return { ...baselines, [id]: next };
}

/* STEP-A14-F18: Component Story Format compatible story metadata. */
export interface WarStepperStory { name: string; args: Record<string, unknown> }
export const warStepperArgTypes = {
  orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  linear: { control: 'boolean' },
  label: { control: 'text' },
} as const;
export const warStepperStories: readonly WarStepperStory[] = [
  { name: 'Default horizontal', args: { orientation: 'horizontal', linear: false } },
  { name: 'Vertical', args: { orientation: 'vertical', linear: false } },
  { name: 'Linear flow', args: { orientation: 'horizontal', linear: true } },
];
export const warStepperStoriesMeta = { title: 'WarStepper', component: 'war-stepper', argTypes: warStepperArgTypes } as const;

/* STEP-A14-F19: interaction scripts built on the harness. */
export interface WarStepperInteractionStep { name: string; run(harness: WarStepperHarness): unknown; expectActive?: number }
export interface WarStepperInteractionEntry { index: number; name: string; ok: boolean; message?: string }
export async function warStepperRunInteraction(
  harness: WarStepperHarness,
  script: readonly WarStepperInteractionStep[],
): Promise<WarStepperInteractionEntry[]> {
  const log: WarStepperInteractionEntry[] = [];
  for (const [index, step] of script.entries()) {
    try {
      await step.run(harness);
      if (step.expectActive !== undefined && harness.getActiveIndex() !== step.expectActive)
        throw new Error(`expected active ${step.expectActive}, got ${harness.getActiveIndex()}`);
      log.push({ index, name: step.name, ok: true });
    } catch (error) {
      log.push({ index, name: step.name, ok: false, message: error instanceof Error ? error.message : String(error) });
      break;
    }
  }
  return log;
}

/* STEP-A14-F20: legacy option migration with coded deprecation warnings. */
export const warStepperMigrationTable: Readonly<Record<string, { to: string | null; removal: string; manual?: boolean }>> = {
  activeIndex: { to: 'activeStep', removal: '2.0.0' },
  stepList: { to: 'steps', removal: '2.0.0' },
  vertical: { to: 'orientation', removal: '2.0.0', manual: true },
  strict: { to: 'linear', removal: '2.0.0' },
};
export interface WarStepperMigration { config: Record<string, unknown>; warnings: string[]; unknown: string[]; manual: string[] }
export function warStepperMigrate(legacy: Record<string, unknown>, shim = true): WarStepperMigration {
  const config: Record<string, unknown> = {};
  const warnings: string[] = [];
  const unknown: string[] = [];
  const manual: string[] = [];
  const modern = new Set(Object.values(warStepperMigrationTable).map((e) => e.to));
  for (const [key, value] of Object.entries(legacy)) {
    const rule = warStepperMigrationTable[key];
    if (!rule) {
      if (modern.has(key) || ['label', 'orientation', 'linear', 'steps', 'activeStep'].includes(key)) config[key] = value;
      else unknown.push(key);
      continue;
    }
    if (!shim) { unknown.push(key); continue; }
    warnings.push(`WAR-STEP-DEP-${key.toUpperCase()}: "${key}" is deprecated, use "${rule.to}" (removed in ${rule.removal})`);
    if (rule.manual) { manual.push(key); continue; }
    if (rule.to && !(rule.to in legacy)) config[rule.to] = value;
  }
  return { config, warnings, unknown, manual };
}
