import type { Framework } from './examples.js';

/** Props the playground controls; those left at their default are omitted from the code. */
export interface SpeedDialPlayground {
  dialDirection?: string;
  trigger?: string;
  color?: string;
  size?: string;
  staticLabels?: boolean;
  backdrop?: boolean;
  label?: string;
}

const DEFAULTS: Readonly<Record<string, string | boolean>> = {
  dialDirection: 'up',
  trigger: 'click',
  color: 'primary',
  size: 'md',
  staticLabels: true,
  backdrop: false,
};
const ORDER = [
  'dialDirection',
  'trigger',
  'color',
  'size',
  'staticLabels',
  'backdrop',
  'label',
] as const;
const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const pascal = (name: string) => name[0]!.toUpperCase() + name.slice(1);
const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const TAGS: Record<Framework, string> = {
  html: 'war-speed-dial',
  react: 'WarSpeedDial',
  angular: 'war-speed-dial-angular',
  vue: 'WarSpeedDial',
  blazor: 'WarSpeedDial',
};

export function changedProps(
  props: SpeedDialPlayground,
): [string, string | boolean][] {
  const out: [string, string | boolean][] = [];
  for (const name of ORDER) {
    const value = props[name];
    if (value === undefined || value === '') continue;
    if (DEFAULTS[name] === value) continue;
    out.push([name, value]);
  }
  return out;
}

function attribute(
  frame: Framework,
  [name, value]: [string, string | boolean],
) {
  if (typeof value === 'string') {
    const text = escape(value);
    return frame === 'html' || frame === 'vue'
      ? `${kebab(name)}="${text}"`
      : frame === 'blazor'
        ? `${pascal(name)}="${text}"`
        : `${name}="${text}"`;
  }
  switch (frame) {
    case 'react':
      return `${name}={${value}}`;
    case 'angular':
      return `[${name}]="${value}"`;
    case 'vue':
      return value ? kebab(name) : `:${kebab(name)}="false"`;
    case 'blazor':
      return `${pascal(name)}="@${value}"`;
    default:
      return value ? kebab(name) : `${kebab(name)}="false"`;
  }
}

/** Idiomatic snippet of one framework for the playground state. */
export function speedDialSnippet(
  frame: Framework,
  props: SpeedDialPlayground,
): string {
  const tag = TAGS[frame];
  const attributes = changedProps(props).map((entry) =>
    attribute(frame, entry),
  );
  const open = [tag, ...attributes].join(' ');
  const actions =
    frame === 'react'
      ? ' actions={actions}'
      : frame === 'angular'
        ? ' [actions]="actions"'
        : frame === 'vue'
          ? ' :actions="actions"'
          : frame === 'blazor'
            ? ' Actions="actions"'
            : '';
  const head = `<${open}${actions}`;
  return frame === 'html' || frame === 'angular'
    ? `${head}></${tag}>`
    : `${head} />`;
}

/** What an accessibility audit can check on a dial without axe-core. */
export function auditSpeedDial(dial: HTMLElement): string[] {
  const problems: string[] = [];
  const root = dial.shadowRoot;
  const base = root?.querySelector<HTMLElement>('[part~="base"]');
  if (!base) return ['no trigger button'];
  const name = base.getAttribute('aria-label') || base.textContent?.trim();
  if (!name) problems.push('trigger has no accessible name');
  const open = dial.getAttribute('data-war-open') === 'true';
  if (base.getAttribute('aria-expanded') !== String(open))
    problems.push('aria-expanded must match data-war-open');
  const controls = base.getAttribute('aria-controls');
  if (!controls) problems.push('aria-controls is missing');
  else if (open && !root?.getElementById(controls))
    problems.push('aria-controls points to nothing while open');
  if (open)
    for (const action of root?.querySelectorAll<HTMLElement>('[data-action]') ??
      [])
      if (!(action.getAttribute('aria-label') || action.textContent?.trim()))
        problems.push(`action ${action.dataset['id']} has no name`);
  return problems;
}

/** The checks of the cross-browser diagnostic, each with a plain answer. */
export function browserCapabilities(win: Window): [string, boolean][] {
  const doc = win.document;
  return [
    ['adoptedStyleSheets', 'adoptedStyleSheets' in doc],
    [
      'Shadow DOM',
      typeof win.HTMLElement.prototype.attachShadow === 'function',
    ],
    ['Pointer Events', 'PointerEvent' in win],
    ['ElementInternals', 'ElementInternals' in win],
    [
      ':focus-visible',
      win.CSS?.supports?.('selector(:focus-visible)') ?? false,
    ],
    [
      'color-mix()',
      win.CSS?.supports?.('color', 'color-mix(in srgb, red, blue)') ?? false,
    ],
  ];
}

export const PLAYWRIGHT_RECIPE = `const dial = page.locator('war-speed-dial');
await dial.getByRole('button', { name: 'Create' }).click();
await expect(dial).toHaveAttribute('data-war-open', 'true');
await expect(dial.getByRole('button', { name: 'Create' })).toHaveAttribute('aria-expanded', 'true');
await dial.getByRole('button', { name: 'Copy' }).click();
await dial.getByRole('button', { name: 'Create' }).click();
await dial.getByRole('button', { name: 'Create' }).press('Escape');
await expect(dial).toHaveAttribute('data-war-open', 'false');`;

export const CYPRESS_RECIPE = `cy.get('war-speed-dial').find('button[aria-expanded]').click();
cy.get('war-speed-dial').should('have.attr', 'data-war-open', 'true');
cy.get('war-speed-dial').contains('button', 'Copy').click();
cy.get('war-speed-dial').find('button[aria-expanded]').click();
cy.get('war-speed-dial').find('button[aria-expanded]').type('{esc}');
cy.get('war-speed-dial').should('have.attr', 'data-war-open', 'false');`;

interface Declaration {
  tagName?: string;
  members?: {
    name: string;
    kind: string;
    privacy?: string;
    static?: boolean;
    type?: { text?: string };
  }[];
  attributes?: {
    name: string;
    type?: { text?: string };
    description?: string;
  }[];
  events?: { name: string; type?: { text?: string }; description?: string }[];
  cssParts?: { name: string; description?: string }[];
  cssProperties?: { name: string; description?: string }[];
  slots?: { name: string; description?: string }[];
}

/** Lines of the API explorer from a Custom Elements Manifest, filtered by a search text. */
export function speedDialApi(
  manifest: { modules: { declarations?: Declaration[] }[] },
  query = '',
): Record<string, string[]> {
  const found = manifest.modules
    .flatMap((module) => module.declarations ?? [])
    .find((entry) => entry.tagName === 'war-speed-dial');
  const match = (text: string) =>
    !query || text.toLowerCase().includes(query.toLowerCase());
  const line = (name: string, type?: string, description?: string) =>
    `${name}${type ? `: ${type}` : ''}${description ? ` - ${description}` : ''}`;
  const keep = (entries: string[]) => entries.filter(match);
  const members = (found?.members ?? []).filter(
    (m) => !m.static && m.privacy !== 'private' && m.privacy !== 'protected',
  );
  return {
    Props: keep(
      members
        .filter((m) => m.kind === 'field')
        .map((m) => line(m.name, m.type?.text)),
    ),
    Attributes: keep(
      (found?.attributes ?? []).map((a) =>
        line(a.name, a.type?.text, a.description),
      ),
    ),
    Events: keep(
      (found?.events ?? []).map((e) =>
        line(e.name, e.type?.text, e.description),
      ),
    ),
    Methods: keep(
      members
        .filter((m) => m.kind === 'method')
        .map((m) => line(`${m.name}()`)),
    ),
    Slots: keep(
      (found?.slots ?? []).map((s) =>
        line(s.name || '(default)', undefined, s.description),
      ),
    ),
    'CSS Parts': keep(
      (found?.cssParts ?? []).map((p) =>
        line(p.name, undefined, p.description),
      ),
    ),
    'CSS Tokens': keep(
      (found?.cssProperties ?? []).map((p) =>
        line(p.name, undefined, p.description),
      ),
    ),
  };
}
