import type { Framework } from './examples.js';

/** Props the playground controls; anything left at its default is omitted from the code. */
export interface SkeletonPlayground {
  variant?: string;
  lines?: number;
  width?: string;
  height?: string;
  animation?: string;
  density?: string;
  loading?: boolean;
}

const DEFAULTS: Readonly<Record<string, string | number | boolean>> = {
  variant: 'text',
  lines: 3,
  animation: 'wave',
  density: 'comfortable',
  loading: false,
};

const ORDER = [
  'variant',
  'lines',
  'width',
  'height',
  'animation',
  'density',
  'loading',
] as const;

const NAMES: Record<Framework, string> = {
  html: 'war-skeleton',
  react: 'WarSkeleton',
  angular: 'war-skeleton-angular',
  vue: 'WarSkeleton',
  blazor: 'WarSkeleton',
};

/** Props that differ from the defaults, in a stable order; empty values are dropped. */
export function changedProps(
  props: SkeletonPlayground,
): [string, string | number | boolean][] {
  const out: [string, string | number | boolean][] = [];
  for (const name of ORDER) {
    const value = props[name];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'number' && !Number.isFinite(value)) continue;
    if (DEFAULTS[name] === value) continue;
    out.push([name, value]);
  }
  return out;
}

function escape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function pascal(name: string): string {
  return name[0]!.toUpperCase() + name.slice(1);
}

function render(
  frame: Framework,
  [name, value]: [string, string | number | boolean],
): string {
  const text = typeof value === 'string' ? escape(value) : String(value);
  switch (frame) {
    case 'react':
      return typeof value === 'string'
        ? `${name}="${text}"`
        : value === true
          ? name
          : `${name}={${text}}`;
    case 'angular':
      return typeof value === 'string'
        ? `${name}="${text}"`
        : `[${name}]="${text}"`;
    case 'vue':
      return typeof value === 'string'
        ? `${name}="${text}"`
        : value === true
          ? name
          : `:${name}="${text}"`;
    case 'blazor':
      return `${pascal(name)}="${text}"`;
    default:
      return value === true ? name : `${name}="${text}"`;
  }
}

/** Idiomatic snippet of one framework for the current playground state. */
export function skeletonSnippet(
  frame: Framework,
  props: SkeletonPlayground,
): string {
  const tag = NAMES[frame];
  const attributes = changedProps(props).map((entry) => render(frame, entry));
  const open = [tag, ...attributes].join(' ');
  return frame === 'react' || frame === 'vue' || frame === 'blazor'
    ? `<${open} />`
    : `<${open}></${tag}>`;
}

/** What a driver-style test reads from a skeleton, without touching its Shadow DOM. */
export interface SkeletonReading {
  loading: boolean;
  variant: string | null;
  lines: number;
  busy: boolean;
}

export function readSkeleton(el: Element): SkeletonReading {
  const host = el as Element & { getLineCount?: () => number };
  return {
    loading: el.getAttribute('data-war-loading') === 'true',
    variant: el.getAttribute('data-war-variant'),
    lines: host.getLineCount?.() ?? 0,
    busy: el.getAttribute('aria-busy') === 'true',
  };
}

export interface Step {
  name: string;
  pass: boolean;
  detail: string;
}

/** Collects expectations as steps; never throws, so a demo can show every result. */
export function stepRecorder(): {
  steps: Step[];
  expectEqual(name: string, actual: unknown, expected: unknown): void;
} {
  const steps: Step[] = [];
  return {
    steps,
    expectEqual(name, actual, expected) {
      steps.push({
        name,
        pass: Object.is(actual, expected),
        detail: `${String(actual)} (expected ${String(expected)})`,
      });
    },
  };
}

/**
 * Checks the accessibility invariants of a skeleton that axe-core cannot see in a unit
 * run: aria-hidden placeholders and an `aria-busy` that matches the loading state.
 */
export function auditSkeleton(el: HTMLElement, loading: boolean): string[] {
  const problems: string[] = [];
  const placeholder = el.shadowRoot?.querySelector('[part=placeholder]');
  if (placeholder?.getAttribute('aria-hidden') !== 'true')
    problems.push('placeholder must be aria-hidden');
  if (el.getAttribute('aria-busy') !== String(loading))
    problems.push(`aria-busy must be ${String(loading)}`);
  if (el.getAttribute('data-war-loading') !== String(loading))
    problems.push('data-war-loading must match');
  if (!loading && !el.shadowRoot?.querySelector('[part=content]:not([hidden])'))
    problems.push('content must be visible when loaded');
  return problems;
}

/** Playwright and Cypress recipes that rely only on public attributes. */
export const PLAYWRIGHT_RECIPE = `const skeleton = page.locator('war-skeleton');
await expect(skeleton).toHaveAttribute('aria-busy', 'true');
await expect(skeleton).toHaveAttribute('data-war-loading', 'true');
await expect(skeleton).toHaveAttribute('aria-busy', 'false');
await expect(page.getByRole('heading', { name: 'Ada Lovelace' })).toBeVisible();`;

export const CYPRESS_RECIPE = `cy.get('war-skeleton').should('have.attr', 'aria-busy', 'true');
cy.get('war-skeleton').should('have.attr', 'data-war-loading', 'true');
cy.get('war-skeleton').should('have.attr', 'aria-busy', 'false');
cy.contains('h3', 'Ada Lovelace').should('be.visible');`;
