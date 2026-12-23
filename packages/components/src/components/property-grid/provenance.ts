/**
 * Which source gave each field of a descriptor, and an inspector that shows it.
 * Nothing is recorded while the grid works: it is read again when asked, so a
 * grid that does not import this pays nothing.
 */
import { formatFields } from './merge-descriptors.js';
import { getSources } from './host-descriptors.js';
import { getInferredSource } from './merge-sources.js';
import type { WarPropertyDescriptorSource } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export interface WarPropertyProvenanceValue {
  readonly source: WarPropertyDescriptorSource;
  readonly value: unknown;
}

export interface WarPropertyProvenance extends WarPropertyProvenanceValue {
  /** Dotted, such as `constraints.max` or `children.top.label`. */
  readonly field: string;
  /** What lower sources said. */
  readonly overridden: readonly WarPropertyProvenanceValue[];
}

const ORDER: readonly WarPropertyDescriptorSource[] = [
  'explicit',
  'decorators',
  'schema',
  'inferred',
];

/** A value that survives `JSON.stringify` and `JSON.parse`. */
function formatPlain(value: unknown): unknown {
  if (typeof value === 'function') return '[function]';
  try {
    return JSON.parse(JSON.stringify(value) ?? 'null') as unknown;
  } catch {
    return String(value);
  }
}

/** Every field of a descriptor by its dotted name. */
function getLeaves(
  fields: Readonly<Record<string, unknown>>,
  prefix = '',
  depth = 0,
): [string, unknown][] {
  return Object.entries(fields).flatMap(
    ([name, value]): [string, unknown][] => {
      const field = `${prefix}${name}`;
      if (name === 'key' || value === undefined) return [];
      if (name === 'constraints')
        return getLeaves(value as never, `${field}.`, depth);
      if (name !== 'properties' || depth > 16) return [[field, value]];
      return Object.entries(value as object).flatMap(([key, child]) =>
        getLeaves(
          formatFields(child as object),
          `${prefix}children.${key}.`,
          depth + 1,
        ),
      );
    },
  );
}

/** The fields of the descriptor of a key, with where each came from. */
export function getDescriptorProvenance(
  host: WarPropertyGrid,
  key: string,
): readonly WarPropertyProvenance[] {
  const { sources } = getSources(host);
  const target = host.value ?? host.heldValue ?? host.objects?.[0];
  sources.inferred = getInferredSource(target);
  const given = host.sourcePrecedence ?? ORDER;
  const order = [...given, ...ORDER.filter((name) => !given.includes(name))];
  const found = new Map<string, WarPropertyProvenanceValue[]>();
  for (const source of order) {
    const descriptor = sources[source]?.get(key);
    if (!descriptor || host.descriptorSources?.includes(source) === false)
      continue;
    for (const [field, value] of getLeaves(formatFields({ ...descriptor })))
      found.set(field, [
        ...(found.get(field) ?? []),
        { source, value: formatPlain(value) },
      ]);
  }
  return [...found].map(([field, [winner, ...overridden]]) => ({
    field,
    ...winner!,
    overridden,
  }));
}

export interface WarPropertyInspectorOptions {
  /** `false` leaves out what was overridden. */
  readonly showOverridden?: boolean;
}

function renderLine(
  document: Document,
  one: WarPropertyProvenance,
  overridden: boolean,
): HTMLElement {
  const line = document.createElement('li');
  line.append(`${one.field}: ${JSON.stringify(one.value)} (${one.source})`);
  if (overridden)
    for (const lost of one.overridden) {
      const struck = document.createElement('del');
      struck.textContent = `${JSON.stringify(lost.value)} (${lost.source})`;
      line.append(' ', struck);
    }
  return line;
}

/**
 * Puts in `target` the provenance of the row that has the focus, and keeps it
 * up to date. Returns what removes it.
 */
export function renderProvenanceInspector(
  host: WarPropertyGrid,
  target: HTMLElement,
  { showOverridden = true }: WarPropertyInspectorOptions = {},
): () => void {
  const document = target.ownerDocument;
  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'Descriptor provenance');
  let key = '';
  const draw = () => {
    const title = document.createElement('strong');
    title.textContent = key;
    const list = document.createElement('ul');
    if (key)
      list.append(
        ...getDescriptorProvenance(host, key).map((one) =>
          renderLine(document, one, showOverridden),
        ),
      );
    panel.replaceChildren(title, list);
  };
  const handleFocus = (event: Event) => {
    const row = event
      .composedPath()
      .find((node) => (node as HTMLElement).dataset?.['row']) as
      HTMLElement | undefined;
    const id = row?.dataset['row'];
    if (!id?.startsWith('[')) return;
    key = (JSON.parse(id) as string[])[0]!;
    draw();
  };
  const controller = { hostUpdated: draw };
  host.shadowRoot?.addEventListener('focusin', handleFocus);
  host.addController(controller);
  target.append(panel);
  draw();
  return () => {
    host.shadowRoot?.removeEventListener('focusin', handleFocus);
    host.removeController(controller);
    panel.remove();
  };
}

/** The public name of `renderProvenanceInspector`. */
export { renderProvenanceInspector as showProvenanceInspector };
