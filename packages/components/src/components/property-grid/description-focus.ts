/** Which property the description panel is about, and what is said of it. */
import { LiveRegionController } from '../../controllers/live-region.js';
import { getPlainDescription } from './help-text.js';
import { getState } from './grid-state.js';
import { formatPath } from './object-path.js';
import { formatName } from './property-infer.js';
import { getPathDescriptor } from './host-descriptors.js';
import { parsePath } from './object-path.js';
import type { WarPropertyFocused } from './description-types.js';
import type { PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The least wait while the arrows run over the rows. */
const WAIT = 300;

/** Grids told by `clearFocus` to show the placeholder. */
const cleared = new WeakSet<WarPropertyGrid>();
const regions = new WeakMap<WarPropertyGrid, LiveRegionController>();
const told = new WeakMap<WarPropertyGrid, string | undefined>();

/** True when the panel has no property to speak of. */
export function isUnfocused(host: WarPropertyGrid): boolean {
  if (host.selectedProperty) {
    cleared.delete(host);
    return false;
  }
  const { placeholderText } = host.descriptionPanel ?? {};
  return placeholderText !== undefined || cleared.has(host);
}

/** The property the user or the app focused last. */
export function getFocusedProperty(
  host: WarPropertyGrid,
): WarPropertyFocused | undefined {
  const keys =
    host.selectedProperty && parsePath(host.selectedProperty, host.pathSyntax);
  if (!keys) return undefined;
  const { label, description } = getPathDescriptor(host, keys);
  return {
    path: formatPath(keys, host.pathSyntax),
    label: label ?? formatName(keys.at(-1)!),
    ...(description && { description }),
  };
}

/** Takes the focus away from the rows and forgets the property. */
export function applyFocusRemoval({ host }: GridContext): boolean {
  const active = host.shadowRoot?.activeElement as HTMLElement | null;
  active?.blur();
  cleared.add(host);
  told.delete(host);
  regions.get(host)?.clear();
  host.selectedProperty = undefined;
  getState(host).pendingFocus = '';
  host.requestUpdate();
  return true;
}

/** The text up to `max` characters, cut between words. */
export function formatShortText(text: string, max = Infinity): string {
  if (text.length <= max) return text;
  const space = text.slice(0, max + 1).lastIndexOf(' ');
  return `${text.slice(0, space > 0 ? space : max)}…`;
}

/**
 * With `a11y.announceDescriptions`, says a newly focused property. Whatever
 * waits is dropped when the focus moves, also to one with nothing to say.
 */
export function handleDescriptionNews(
  context: GridContext,
  row: PropertyRow | undefined,
): void {
  const { host } = context;
  const { announceDescriptions, descriptionMaxLength } = host.a11y ?? {};
  // The row the panel shows: `selectedProperty` may be one drawing ahead.
  const id =
    announceDescriptions && host.selectedProperty ? row?.id : undefined;
  if (told.get(host) === id) return;
  told.set(host, id);
  let region = regions.get(host);
  region?.clear();
  const description = row?.descriptor.description;
  if (!id || !description) return;
  if (!region) {
    region = new LiveRegionController(host, { debounce: WAIT });
    regions.set(host, region);
  }
  const words = getPlainDescription(context, description, row.descriptor);
  region.announce(
    `${row.label}. ${formatShortText(words, descriptionMaxLength)}`,
  );
}
