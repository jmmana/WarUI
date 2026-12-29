/** What a row shows when it has no editor of its own. */
import { html, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { resolveKey } from './object-path.js';
import { formatLink } from './name-render.js';
import { formatScalar } from './property-infer.js';
import { focusProperty, type GridContext } from './features/grid.js';
import { isLocalized, formatDisplay } from './localized-editors.js';
import { getDirection } from './value-direction.js';
import { createValue } from './create-value.js';
import { formatSummary } from './summary.js';
import { applyInput, type EditorProps } from './editor-render.js';

/** A circular value as a link to the row it repeats. */
function renderLink(
  context: GridContext,
  link: readonly string[],
): TemplateResult {
  const name = formatLink(link);
  return html`<button
    class="link"
    type="button"
    role="link"
    aria-label=${context.text('propertyGridReference', { name })}
    @click=${() => void focusProperty(context, link.map(resolveKey) as string[])}
  >
    ↻ ${name}
  </button>`;
}

/** Fills a missing object with the values of its descriptors. */
function renderCreate(props: EditorProps): TemplateResult {
  const { context, row, tab } = props;
  return html`<button
    class="create"
    part="editor"
    type="button"
    tabindex=${tab}
    aria-label=${context.text('propertyGridCreateName', { name: row.label })}
    @click=${() => applyInput(props, createValue(row.descriptor))}
  >
    ${context.text('propertyGridCreate')}
  </button>`;
}

/** What an object, an array or a value that cannot be edited shows. */
export function renderSummary(props: EditorProps): TemplateResult {
  const { context, row } = props;
  const { value, mixed, circular, type, link, descriptor } = row;
  const empty = value === null || value === undefined;
  if (empty && type === 'object' && descriptor.properties && !props.locked)
    return renderCreate(props);
  if (link && context.host.cycles !== 'error') return renderLink(context, link);
  let summary: string;
  if (circular) summary = context.text('propertyGridCircular');
  else if (value instanceof Map || value instanceof Set)
    summary = context.text('propertyGridItems', { count: value.size });
  else if (empty) summary = context.text('propertyGridNone');
  else if (Array.isArray(value))
    summary = context.text(mixed ? 'propertyGridMixed' : 'propertyGridItems', {
      count: value.length,
    });
  else if (descriptor.summary)
    summary = formatSummary(descriptor.summary, value);
  else if (type === 'object')
    summary = context.text('propertyGridFields', {
      count: Object.keys(value).length,
    });
  else if (typeof value === 'function')
    summary = context.text('propertyGridFunction');
  else if (ArrayBuffer.isView(value))
    summary = `${value.constructor.name} [${Array.from(
      value as Uint8Array,
    ).join(',')}]`;
  // Weak maps and the like show their kind.
  else
    summary =
      formatScalar(value) || Object.prototype.toString.call(value).slice(8, -1);
  const shown = isLocalized(context, row)
    ? formatDisplay(context, row)
    : summary;
  return html`<span
    class="summary"
    dir=${getDirection(row, 'auto')}
    lang=${ifDefined(descriptor.valueLang)}
    >${shown}</span
  >`;
}
