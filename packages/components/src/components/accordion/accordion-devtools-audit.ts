import type { WarAccordion } from './war-accordion.js';

export type WarAccordionAxeImpact = 'minor' | 'moderate' | 'serious' | 'critical';

export interface WarAccordionAxeViolation {
  id: string;
  impact: WarAccordionAxeImpact;
  help: string;
  target: string;
  /** `component` for WarAccordion's own markup, `content` for consumer panel content. */
  source: 'component' | 'content';
}

export interface WarAccordionAxeReport {
  violations: WarAccordionAxeViolation[];
  checked: number;
}

/** Minimal axe-core surface so CI can pass the real engine. */
export interface WarAccordionAxeEngine {
  run(
    context: Element,
    options?: unknown,
  ): Promise<{
    violations: {
      id: string;
      impact?: string | null;
      help: string;
      nodes: { target: unknown[] }[];
    }[];
  }>;
}


/** Runs get accessible name. */
const getAccessibleName = (trigger: HTMLElement): string => {
  const label = trigger.getAttribute('aria-label');
  if (label) return label.trim();
  const walk = (node: Node): string =>
    node.nodeType === 3
      ? (node.textContent ?? '')
      : node instanceof Element && node.getAttribute('aria-hidden') === 'true'
        ? ''
        : [...node.childNodes].map(walk).join(' ');
  return walk(trigger).replace(/\s+/g, ' ').trim();
};


/** Built-in structural audit of trigger roles, aria-expanded, aria-controls, region labels and headings. */
export function getAuditAccordionAccessibility(
  accordion: WarAccordion,
): WarAccordionAxeReport {
  const violations: WarAccordionAxeViolation[] = [];
  let checked = 0;
  for (const item of accordion.getItems()) {
    const root = item.shadowRoot;
    if (!root) continue;
    const label = item.header || item.value;
    const add = (
      id: string,
      impact: WarAccordionAxeImpact,
      help: string,
    ): void => {
      violations.push({ id, impact, help, target: `war-accordion-item[value="${item.value}"]`, source: 'component' });
    };
    const trigger = root.querySelector<HTMLElement>('[part=trigger]');
    const panel = root.querySelector<HTMLElement>('.panel');
    const heading = root.querySelector<HTMLElement>('[role=heading]');
    checked += 1;
    if (!trigger) {
      add('button-name', 'critical', `${label}: trigger missing`);
      continue;
    }
    if (!getAccessibleName(trigger)) add('button-name', 'critical', `${label}: trigger needs an accessible name`);
    if (!trigger.hasAttribute('aria-expanded')) add('aria-required-attr', 'critical', `${label}: aria-expanded missing`);
    const controls = trigger.getAttribute('aria-controls');
    if (controls && !root.getElementById(controls))
      add('aria-valid-attr-value', 'critical', `${label}: aria-controls points to a missing panel`);
    if (!heading) add('heading-order', 'moderate', `${label}: trigger is not inside a heading`);
    else {
      const level = Number(heading.getAttribute('aria-level'));
      if (!(level >= 1 && level <= 6)) add('heading-order', 'moderate', `${label}: invalid heading level ${level}`);
    }
    if (panel && panel.getAttribute('role') === 'region' && !panel.hasAttribute('aria-labelledby') && !panel.hasAttribute('aria-label'))
      add('aria-region-name', 'serious', `${label}: region needs a name`);
    for (const decorative of root.querySelectorAll('.indicator'))
      if (decorative.getAttribute('aria-hidden') !== 'true' && trigger.contains(decorative))
        add('aria-hidden-icon', 'moderate', `${label}: decorative icon is exposed`);
  }
  return { violations, checked };
}


/** Runs the built-in audit and, when given, the real axe engine on the demo subtree only. */
export async function handleAxe(
  accordion: WarAccordion,
  axe?: WarAccordionAxeEngine,
): Promise<WarAccordionAxeReport> {
  const report = getAuditAccordionAccessibility(accordion);
  if (axe) {
    const result = await axe.run(accordion);
    for (const violation of result.violations)
      report.violations.push({
        id: violation.id,
        impact: (violation.impact ?? 'minor') as WarAccordionAxeImpact,
        help: violation.help,
        target: JSON.stringify(violation.nodes[0]?.target?.[0] ?? '').replace(/^"|"$/g, ''),
        source: 'content',
      });
  }
  return report;
}


/** True when any serious or critical violation is present, which fails CI. */
export const hasBlockingAxeViolation = (report: WarAccordionAxeReport): boolean =>
  report.violations.some((v) => v.impact === 'serious' || v.impact === 'critical');


export interface WarAccordionAxNode {
  role: string;
  name: string;
  level?: number;
  expanded?: boolean;
  disabled?: boolean;
  controls?: string;
  children: WarAccordionAxNode[];
}


/** Role, name and state tree; hidden panels and decorative icons are excluded. */
export function getAccessibilityTree(accordion: WarAccordion): WarAccordionAxNode {
  const children: WarAccordionAxNode[] = [];
  for (const item of accordion.getItems()) {
    const root = item.shadowRoot;
    const trigger = root?.querySelector<HTMLElement>('[part=trigger]');
    if (!root || !trigger) continue;
    const heading = root.querySelector<HTMLElement>('[role=heading]');
    const name = getAccessibleName(trigger);
    const controls = trigger.getAttribute('aria-controls') ?? undefined;
    const button: WarAccordionAxNode = {
      role: 'button',
      name,
      expanded: trigger.getAttribute('aria-expanded') === 'true',
      disabled: trigger.getAttribute('aria-disabled') === 'true' || undefined,
      controls: controls ? 'region' : undefined,
      children: [],
    };
    const node: WarAccordionAxNode = {
      role: 'heading',
      name,
      level: Number(heading?.getAttribute('aria-level') ?? 0) || undefined,
      children: [button],
    };
    children.push(node);
    const panel = root.querySelector<HTMLElement>('.panel');
    if (panel && item.expanded && !panel.hidden)
      children.push({ role: 'region', name, children: [] });
  }
  return { role: 'group', name: accordion.getAttribute('aria-label') ?? '', children };
}


/** Deterministic text form: one indented line per node, flags in fixed order. */
export function getSerializeAccessibilityTree(node: WarAccordionAxNode, depth = 0): string {
  const flags = [
    node.level !== undefined ? `level=${node.level}` : '',
    node.expanded !== undefined ? `expanded=${node.expanded}` : '',
    node.disabled ? 'disabled' : '',
    node.controls ? `controls=${node.controls}` : '',
  ].filter(Boolean);
  const line = `${'  '.repeat(depth)}${node.role} "${node.name}"${flags.length ? ` [${flags.join(' ')}]` : ''}`;
  return [line, ...node.children.map((child) => getSerializeAccessibilityTree(child, depth + 1))].join('\n');
}


export interface WarAccordionSnapshotMatch {
  pass: boolean;
  actual: string;
  /** Lines prefixed with - (expected) and + (actual); empty when equal. */
  diff: string[];
}


/** Runs get to match accessibility snapshot. */
export function getToMatchAccessibilitySnapshot(
  accordion: WarAccordion,
  snapshot: string,
): WarAccordionSnapshotMatch {
  const actual = getSerializeAccessibilityTree(getAccessibilityTree(accordion));
  if (actual === snapshot.trim()) return { pass: true, actual, diff: [] };
  const a = actual.split('\n');
  const e = snapshot.trim().split('\n');
  const diff: string[] = [];
  for (let i = 0; i < Math.max(a.length, e.length); i += 1)
    if (a[i] !== e[i]) {
      if (e[i] !== undefined) diff.push(`- ${e[i]}`);
      if (a[i] !== undefined) diff.push(`+ ${a[i]}`);
    }
  return { pass: false, actual, diff };
}
export { getAuditAccordionAccessibility as auditAccordionAccessibility };
export { handleAxe as runAxe };
export { getSerializeAccessibilityTree as serializeAccessibilityTree };
export { getToMatchAccessibilitySnapshot as toMatchAccessibilitySnapshot };
