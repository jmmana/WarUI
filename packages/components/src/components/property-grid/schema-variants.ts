/**
 * The selector of each `oneOf` or `anyOf` of the schema. Values both branches
 * have are kept; the ones only the old branch has are removed, after asking.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import { formatName } from './property-infer.js';
import { COMPOSITION, type SchemaVariant } from './schema-composition.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

interface Held {
  list: readonly SchemaVariant[];
  chosen: Record<string, number>;
  /** A switch that waits for the user to accept what it removes. */
  asked?: { readonly path: string; readonly to: number };
  announced?: string;
}

const held = new WeakMap<WarPropertyGrid, Held>();
const composed = new WeakMap<object, boolean>();

function getHeld(host: WarPropertyGrid): Held {
  let one = held.get(host);
  if (!one) held.set(host, (one = { list: [], chosen: {} }));
  return one;
}

/** The branches picked by hand, by dotted path. */
export const getChosen = (
  host: WarPropertyGrid,
): Readonly<Record<string, number>> => getHeld(host).chosen;

/** Keeps the choices that the last reading of the schema found. */
export function setVariants(
  host: WarPropertyGrid,
  list: readonly SchemaVariant[] = [],
): void {
  getHeld(host).list = list;
}

/**
 * What the reading of a composed schema depends on beyond the schema itself:
 * the object and the branches picked.
 */
export function getSchemaStamp(host: WarPropertyGrid): string | undefined {
  const { schema } = host;
  if (typeof schema !== 'object' || schema === null) return undefined;
  let is = composed.get(schema);
  if (is === undefined) {
    const words = COMPOSITION.split(' ').map((word) => `"${word}":`);
    const text = JSON.stringify(schema);
    composed.set(schema, (is = words.some((word) => text.includes(word))));
  }
  if (!is) return undefined;
  try {
    return JSON.stringify([getState(host).targets[0], getChosen(host)]);
  } catch {
    return undefined;
  }
}

/** The fields that leave and arrive with a switch. */
function getChanges(variant: SchemaVariant, to: number) {
  const before = variant.fields[variant.index]!;
  const after = variant.fields[to]!;
  const differ = (one: readonly string[], other: readonly string[]) =>
    one.filter((name) => !other.includes(name) && name !== variant.key);
  return { removed: differ(before, after), added: differ(after, before) };
}

/** The removed fields that hold something. */
function getFilled(
  host: WarPropertyGrid,
  path: readonly string[],
  names: readonly string[],
): string[] {
  const object = getPath(getState(host).targets[0], path) as
    Record<string, unknown> | undefined;
  return names.filter(
    (name) => object?.[name] !== undefined && object[name] !== '',
  );
}

/** Writes the new branch and drops what only the old one had. */
async function applySwitch(
  context: GridContext,
  variant: SchemaVariant,
  to: number,
): Promise<void> {
  const { host, text } = context;
  const { path, key, values, labels, index } = variant;
  const { added, removed } = getChanges(variant, to);
  const detail = {
    path,
    from: labels[index],
    to: labels[to],
    added,
    removed,
  };
  const state = getHeld(host);
  state.asked = undefined;
  const event = new CustomEvent('war-variant-change', {
    detail,
    cancelable: true,
    bubbles: true,
    composed: true,
  });
  if (!host.dispatchEvent(event)) return void host.requestUpdate();
  const dropped = getFilled(host, path, removed);
  state.chosen = { ...state.chosen, [path.join('.')]: to };
  state.announced = text('propertyGridVariantChanged', {
    added: added.length,
    removed: removed.length,
  });
  await host.transaction(() => {
    if (key) void host.setValue([...path, key], values![to]);
    for (const name of dropped) void host.setValue([...path, name], undefined);
  });
  host.requestUpdate();
}

/** Switches at once, or asks first when values would be lost. */
function handlePick(
  context: GridContext,
  variant: SchemaVariant,
  to: number,
): void {
  const { removed } = getChanges(variant, to);
  if (!getFilled(context.host, variant.path, removed).length)
    return void applySwitch(context, variant, to);
  getHeld(context.host).asked = { path: variant.path.join('.'), to };
  context.host.requestUpdate();
}

/** The question before values are removed. */
function renderQuestion(
  context: GridContext,
  variant: SchemaVariant,
  to: number,
): TemplateResult {
  const { host, text } = context;
  const names = getFilled(host, variant.path, getChanges(variant, to).removed);
  const cancel = () => {
    getHeld(host).asked = undefined;
    host.requestUpdate();
  };
  return html`<p part="error" role="alert">
    ${text('propertyGridVariantRemoves', {
      names: names.map(formatName).join(', '),
    })}
    <button
      part="retry"
      type="button"
      @click=${() => void applySwitch(context, variant, to)}
    >
      ${text('propertyGridVariantSwitch')}
    </button>
    <button part="retry" type="button" @click=${cancel}>
      ${text('propertyGridVariantKeep')}
    </button>
  </p>`;
}

function renderSelector(
  context: GridContext,
  variant: SchemaVariant,
): TemplateResult {
  const { path, key, index, labels } = variant;
  const asked = getHeld(context.host).asked;
  const waiting = asked?.path === path.join('.') ? asked.to : undefined;
  const name =
    [...path, ...(key ? [key] : [])].map(formatName).join(' › ') ||
    context.text('propertyGridVariant');
  return html`<label part="variant">
      <span>${name}</span>
      <select
        ?disabled=${context.isDisabled || context.host.readOnly}
        @change=${(e: Event) => {
          const to = Number((e.target as HTMLSelectElement).value);
          handlePick(context, variant, to);
        }}
      >
        ${labels.map(
          (label, i) =>
            html`<option value=${i} .selected=${live(i === (waiting ?? index))}>
              ${label}
            </option>`,
        )}
      </select>
    </label>
    ${
      waiting === undefined
        ? nothing
        : renderQuestion(context, variant, waiting)
    }`;
}

/** One selector per choice, above the rows; lists have none. */
export function renderVariants(
  context: GridContext,
): TemplateResult | typeof nothing {
  const state = getHeld(context.host);
  const list = state.list.filter((one) => !one.path.includes('*'));
  if (context.host.schema === undefined || !list.length) return nothing;
  return html`<div class="variants">
    ${list.map((variant) => renderSelector(context, variant))}
    <span class="hidden-text" role="status">${state.announced}</span>
  </div>`;
}
