import type { WarAccordion } from './war-accordion.js';

export type WarAccordionPlaygroundMethod = 'expand' | 'collapse' | 'toggle' | 'expandAll' | 'collapseAll' | 'focusItem' | 'getExpanded';

export interface WarAccordionMethodCall { snippet: string; returned: unknown }


/** Calls the real method and returns the snippet plus its return value; single mode reports the blocked expandAll. */
export function getCallAccordionMethod(
  accordion: WarAccordion,
  method: WarAccordionPlaygroundMethod,
  value = '',
): WarAccordionMethodCall {
  switch (method) {
    case 'expand': return { snippet: `accordion.open('${value}')`, returned: accordion.open(value) };
    case 'collapse': return { snippet: `accordion.close('${value}')`, returned: accordion.close(value) };
    case 'toggle': return { snippet: `accordion.toggle('${value}')`, returned: accordion.toggle(value) };
    case 'focusItem': return { snippet: `accordion.focusItem('${value}')`, returned: accordion.focusItem(value) };
    case 'expandAll': return { snippet: 'accordion.expandAll()', returned: accordion.expandAll() };
    case 'collapseAll': return { snippet: 'accordion.collapseAll()', returned: accordion.collapseAll() };
    default: return { snippet: 'accordion.getExpanded()', returned: accordion.getExpanded() };
  }
}


export interface WarAccordionSingleProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string;
}

export interface WarAccordionMultipleProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
}

/** Discriminated by `multiple`: single mode takes a string, multiple mode an array. */
export type WarAccordionProps = WarAccordionSingleProps | WarAccordionMultipleProps;

export interface WarAccordionDiagnostic { code: number; message: string; prop: 'value' | 'defaultValue' }


/** Runtime mirror of the compiler check, used by the docs compiler-diagnostics panel. */
export function getDiagnoseAccordionProps(props: { multiple?: boolean; value?: unknown; defaultValue?: unknown }): WarAccordionDiagnostic[] {
  const out: WarAccordionDiagnostic[] = [];
  const wantArray = props.multiple === true;
  for (const prop of ['value', 'defaultValue'] as const) {
    const v = props[prop];
    if (v === undefined || v === null) continue;
    if (wantArray && !Array.isArray(v))
      out.push({ code: 2322, prop, message: `Type 'string' is not assignable to type 'string[]'. (${prop} must be an array when multiple is true)` });
    if (!wantArray && Array.isArray(v))
      out.push({ code: 2322, prop, message: `Type 'string[]' is not assignable to type 'string'. (${prop} must be a string when multiple is false)` });
  }
  return out;
}


export interface WarAccordionControlAnalysis {
  mode: 'controlled' | 'uncontrolled';
  warnings: string[];
}

/** Guidance used by the docs: value makes it controlled; mixing or switching modes is reported. */
export function getAnalyzeAccordionControl(input: {
  value?: unknown;
  defaultValue?: unknown;
  hasChangeHandler: boolean;
  previouslyControlled?: boolean;
}): WarAccordionControlAnalysis {
  const controlled = input.value !== undefined;
  const warnings: string[] = [];
  if (controlled && input.defaultValue !== undefined)
    warnings.push('Both value and defaultValue are set: defaultValue is ignored while value is defined.');
  if (controlled && !input.hasChangeHandler)
    warnings.push('Controlled without a value-change handler: the accordion is read-only.');
  if (input.previouslyControlled === true && !controlled)
    warnings.push('Switched from controlled to uncontrolled: keep value defined (use null for none).');
  if (input.previouslyControlled === false && controlled)
    warnings.push('Switched from uncontrolled to controlled: decide on one mode for the lifetime of the component.');
  return { mode: controlled ? 'controlled' : 'uncontrolled', warnings };
}


export type WarAccordionWarningCode =
  | 'duplicate-id'
  | 'missing-header'
  | 'heading-level-range'
  | 'interactive-in-header'
  | 'all-disabled'
  | 'unknown-prop';

export interface WarAccordionWarning { code: WarAccordionWarningCode; message: string; item?: string }

export interface WarAccordionDiagnoseInput {
  items: readonly { value: string; header?: string; disabled?: boolean; headerHtml?: string }[];
  headingLevel?: number;
  props?: readonly string[];
  knownProps?: readonly string[];
}


/** Finds the common misconfigurations; every warning has a stable code and an actionable message. */
export function getDiagnoseAccordionConfig(input: WarAccordionDiagnoseInput): WarAccordionWarning[] {
  const out: WarAccordionWarning[] = [];
  const seen = new Set<string>();
  for (const item of input.items) {
    if (seen.has(item.value)) out.push({ code: 'duplicate-id', item: item.value, message: `Duplicate item id "${item.value}": ids must be unique.` });
    seen.add(item.value);
    if (!item.header?.trim()) out.push({ code: 'missing-header', item: item.value, message: `Item "${item.value}" has no header text, so its trigger has no accessible name.` });
    if (item.headerHtml && /<(button|a|input|select)\b/i.test(item.headerHtml))
      out.push({ code: 'interactive-in-header', item: item.value, message: `Item "${item.value}" nests an interactive element inside the header; the trigger is already a button.` });
  }
  if (input.headingLevel !== undefined && !(Number.isInteger(input.headingLevel) && input.headingLevel >= 1 && input.headingLevel <= 6))
    out.push({ code: 'heading-level-range', message: `headingLevel ${input.headingLevel} is out of range; use 1 to 6.` });
  if (input.items.length > 0 && input.items.every((i) => i.disabled))
    out.push({ code: 'all-disabled', message: 'Every item is disabled; nothing can be opened.' });
  for (const prop of input.props ?? [])
    if (input.knownProps && !input.knownProps.includes(prop))
      out.push({ code: 'unknown-prop', message: `Unknown prop "${prop}" was passed; check the spelling.` });
  return out;
}


export interface WarWarning extends WarAccordionWarning { level: 'warn' | 'error' }

export interface WarAccordionWarningConfig {
  handler?: (warning: WarWarning) => void;
  silence?: readonly WarAccordionWarningCode[];
  level?: 'warn' | 'error';
  /** When true, warnings are stripped entirely (production builds). */
  production?: boolean;
}

let warningConfig: WarAccordionWarningConfig = {};


/** Runs get configure war accordion warnings. */
export function getConfigureWarAccordionWarnings(config: WarAccordionWarningConfig): void {
  warningConfig = { ...config };
}

/** Runs get reset war accordion warnings. */
export function getResetWarAccordionWarnings(): void {
  warningConfig = {};
}


/** Routes warnings through the configured handler; silenced codes and production builds emit nothing. Returns what was emitted. */
export function getReportAccordionWarnings(warnings: readonly WarAccordionWarning[]): WarWarning[] {
  if (warningConfig.production) return [];
  const level = warningConfig.level ?? 'warn';
  const emitted: WarWarning[] = [];
  for (const warning of warnings) {
    if (warningConfig.silence?.includes(warning.code)) continue;
    const full: WarWarning = { ...warning, level };
    emitted.push(full);
    if (warningConfig.handler) warningConfig.handler(full);
    else console.warn(`[war-accordion] ${warning.code}: ${warning.message}`);
  }
  return emitted;
}
export { getCallAccordionMethod as callAccordionMethod };
export { getDiagnoseAccordionProps as diagnoseAccordionProps };
export { getAnalyzeAccordionControl as analyzeAccordionControl };
export { getDiagnoseAccordionConfig as diagnoseAccordionConfig };
export { getConfigureWarAccordionWarnings as configureWarAccordionWarnings };
export { getResetWarAccordionWarnings as resetWarAccordionWarnings };
export { getReportAccordionWarnings as reportAccordionWarnings };
