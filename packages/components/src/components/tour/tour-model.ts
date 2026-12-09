export type WarTourPlacement = 'top' | 'bottom' | 'start' | 'end' | 'center';
export type WarTourShape = 'rect' | 'circle' | 'path';
export type WarTourTarget = string | Element | (() => Element | null) | null;

export interface WarTourRule {
  role?: string | readonly string[];
  flag?: string;
  exists?: string;
  equals?: Record<string, string | number | boolean>;
  from?: string;
  until?: string;
}

export interface WarTourField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'select' | 'checkbox';
  options?: readonly string[];
  required?: boolean;
}

export interface WarTourStep {
  id?: string;
  title?: string;
  text?: string;
  markdown?: string;
  target?: WarTourTarget;
  targets?: readonly WarTourTarget[];
  placement?: WarTourPlacement;
  align?: 'start' | 'center' | 'end';
  type?: 'card' | 'modal' | 'banner';
  when?: WarTourRule;
  next?: string;
  branches?: readonly { label: string; next: string }[];
  waitFor?: string | (() => Promise<unknown>);
  timeout?: number;
  onMissing?: 'skip' | 'center' | 'stop';
  padding?: number;
  shape?: WarTourShape;
  path?: string;
  pulse?: boolean;
  interactive?: boolean;
  advanceOn?: string;
  advanceWhen?: { minLength?: number; pattern?: string; checked?: boolean };
  hint?: string;
  delay?: number;
  route?: string;
  section?: string;
  image?: string;
  video?: string;
  alt?: string;
  icon?: string;
  entrance?: 'fade' | 'slide' | 'scale' | 'none';
  actions?: readonly { id: string; label: string }[];
  form?: readonly WarTourField[];
  shortcut?: readonly string[];
  link?: { href: string; label: string };
  footer?: string;
  slot?: string;
  list?: readonly string[];
}

export interface WarTourDefinition {
  steps: readonly WarTourStep[];
  title?: string;
  version?: string;
  requires?: readonly string[];
  audience?: WarTourRule;
  priority?: number;
  from?: string;
  until?: string;
  maxViews?: number;
  page?: string;
}

export interface WarTourContext {
  role?: string;
  flags?: readonly string[];
  values?: Record<string, string | number | boolean>;
}

export interface WarTourBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function matchesRule(
  rule: WarTourRule | undefined,
  context: WarTourContext,
  exists: (selector: string) => boolean,
  now: number,
): string {
  if (!rule) return '';
  const roles = typeof rule.role === 'string' ? [rule.role] : rule.role;
  if (roles && !roles.includes(context.role ?? ''))
    return `role is not ${roles.join(' or ')}`;
  if (rule.flag && !context.flags?.includes(rule.flag))
    return `flag ${rule.flag} is off`;
  if (rule.exists && !exists(rule.exists))
    return `${rule.exists} is not on the page`;
  for (const [key, value] of Object.entries(rule.equals ?? {}))
    if (context.values?.[key] !== value) return `${key} is not ${value}`;
  if (rule.from && now < Date.parse(rule.from)) return `before ${rule.from}`;
  if (rule.until && now > Date.parse(rule.until)) return `after ${rule.until}`;
  return '';
}

export function validateSteps(
  steps: readonly WarTourStep[],
  exists: (selector: string) => boolean,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  steps.forEach((step, index) => {
    const name = `step ${index + 1}`;
    if (step.id) {
      if (ids.has(step.id)) issues.push(`${name}: duplicate id "${step.id}"`);
      ids.add(step.id);
    }
    if (!step.title) issues.push(`${name}: no title`);
    if (typeof step.target === 'string' && !exists(step.target))
      issues.push(`${name}: target "${step.target}" not found`);
  });
  for (const step of steps)
    for (const next of [
      step.next,
      ...(step.branches ?? []).map((branch) => branch.next),
    ])
      if (next && !ids.has(next)) issues.push(`unknown next step "${next}"`);
  return issues;
}

/** Puts the card beside a box, flipping and shifting to stay in the bounds. */
export function placeCard(
  target: WarTourBox,
  card: { width: number; height: number },
  bounds: WarTourBox,
  placement: WarTourPlacement,
  options: {
    flip?: boolean;
    align?: 'start' | 'center' | 'end';
    gap?: number;
    rtl?: boolean;
  } = {},
): { x: number; y: number; side: WarTourPlacement } {
  const { flip = true, align = 'center', gap = 12, rtl = false } = options;
  const clamp = (value: number, min: number, size: number, length: number) =>
    Math.max(min, Math.min(value, min + length - size));
  if (placement === 'center')
    return {
      x: bounds.x + (bounds.width - card.width) / 2,
      y: bounds.y + (bounds.height - card.height) / 2,
      side: 'center',
    };
  const left: WarTourPlacement = rtl ? 'end' : 'start';
  const room: Record<string, number> = {
    top: target.y - bounds.y - gap - card.height,
    bottom:
      bounds.y + bounds.height - target.y - target.height - gap - card.height,
    [left]: target.x - bounds.x - gap - card.width,
    [left === 'start' ? 'end' : 'start']:
      bounds.x + bounds.width - target.x - target.width - gap - card.width,
  };
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  let side: Exclude<WarTourPlacement, 'center'> = placement;
  if (flip && room[side]! < 0 && room[opposite[side]]! > room[side]!)
    side = opposite[side];
  const offset = (start: number, length: number, size: number) =>
    align === 'start'
      ? start
      : align === 'end'
        ? start + length - size
        : start + (length - size) / 2;
  let x: number;
  let y: number;
  if (side === 'top' || side === 'bottom') {
    x = offset(target.x, target.width, card.width);
    y =
      side === 'top'
        ? target.y - gap - card.height
        : target.y + target.height + gap;
  } else {
    y = offset(target.y, target.height, card.height);
    x =
      side === left
        ? target.x - gap - card.width
        : target.x + target.width + gap;
  }
  return {
    x: clamp(x, bounds.x, card.width, bounds.width),
    y: clamp(y, bounds.y, card.height, bounds.height),
    side,
  };
}

/** SVG path of one highlight hole. */
export function holePath(
  box: WarTourBox,
  shape: WarTourShape,
  radius: number,
  custom = '',
): string {
  const { x, y, width: w, height: h } = box;
  if (shape === 'path' && custom)
    // The custom path is drawn in a 100 by 100 box and stretched.
    return custom.replace(
      /(-?[\d.]+)[ ,]+(-?[\d.]+)/g,
      (_, px: string, py: string) =>
        `${x + (Number(px) / 100) * w} ${y + (Number(py) / 100) * h}`,
    );
  if (shape === 'circle') {
    const r = Math.hypot(w, h) / 2;
    const cx = x + w / 2;
    const cy = y + h / 2;
    return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  }
  const r = Math.min(radius, w / 2, h / 2);
  return `M${x + r} ${y}h${w - r * 2}a${r} ${r} 0 0 1 ${r} ${r}v${h - r * 2}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - r * 2)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - r * 2)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
}

/** Replaces `{name}` and `{name|fallback}` with variables. */
export function fillVariables(
  text: string,
  variables: Record<string, unknown>,
  format: (value: unknown) => string = String,
): string {
  return text.replace(
    /\{(\w+)(?:\|([^}]*))?\}/g,
    (match, name: string, fallback?: string) => {
      const value = variables[name];
      if (value === undefined || value === '') return fallback ?? match;
      return typeof value === 'string' ? value : format(value);
    },
  );
}

export type WarTourToken =
  | { kind: 'text' | 'bold' | 'italic' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string };

export function safeHref(href: string): string {
  return /^(https?:|mailto:|#|\/|\.)/i.test(href.trim()) ? href.trim() : '';
}

/** A tiny markdown subset, returned as data so nothing is parsed as HTML. */
export function parseMarkdown(
  source: string,
): { list: boolean; tokens: WarTourToken[] }[] {
  return source
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const list = /^\s*[-*]\s+/.test(line);
      const body = list ? line.replace(/^\s*[-*]\s+/, '') : line;
      const tokens: WarTourToken[] = [];
      const pattern =
        /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
      let last = 0;
      for (const match of body.matchAll(pattern)) {
        if (match.index > last)
          tokens.push({ kind: 'text', text: body.slice(last, match.index) });
        if (match[1]) tokens.push({ kind: 'bold', text: match[1] });
        else if (match[2]) tokens.push({ kind: 'italic', text: match[2] });
        else if (match[3]) tokens.push({ kind: 'code', text: match[3] });
        else {
          const href = safeHref(match[5]!);
          tokens.push(
            href
              ? { kind: 'link', text: match[4]!, href }
              : { kind: 'text', text: match[4]! },
          );
        }
        last = match.index + match[0].length;
      }
      if (last < body.length)
        tokens.push({ kind: 'text', text: body.slice(last) });
      return { list, tokens };
    });
}

/** Key cap names adapted to the platform. */
export function keyCaps(keys: readonly string[], mac: boolean): string[] {
  const names: Record<string, string> = mac
    ? { Mod: '⌘', Alt: '⌥', Shift: '⇧', Enter: '↩' }
    : { Mod: 'Ctrl' };
  return keys.map((key) => names[key] ?? key);
}

/** Server markup of the first step; needs no browser APIs. */
export function renderWarTourSsr(
  steps: readonly WarTourStep[],
  label = 'Tour',
): string {
  const escape = (value: string) =>
    value.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
  const first = steps[0];
  return `<war-tour label="${escape(label)}" mode="inline"><template shadowrootmode="open"><div role="group" aria-label="${escape(label)}"><h2>${escape(first?.title ?? '')}</h2><p>${escape(first?.text ?? '')}</p></div></template></war-tour>`;
}

/** Turns flat rows (`element, heading, body`) into steps. */
export function warTourRowsAdapter(
  rows: readonly { element?: string; heading: string; body?: string }[],
): WarTourStep[] {
  return rows.map((row, index) => ({
    id: `row-${index + 1}`,
    target: row.element ?? null,
    title: row.heading,
    text: row.body ?? '',
  }));
}
