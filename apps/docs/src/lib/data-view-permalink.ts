import { PLAYGROUND_COLUMNS } from './data-view-playground.js';

/** The state a permalink of the playground carries. */
export interface PermalinkState {
  density: string;
  selection: string;
  count: string;
  headers: boolean;
  sort: { field: string; direction: 'asc' | 'desc' }[];
  selected: (string | number)[];
}

export const PERMALINK_VERSION = 1;
export const PERMALINK_DEFAULTS: PermalinkState = {
  density: 'standard',
  selection: 'multiple',
  count: '50',
  headers: true,
  sort: [],
  selected: [],
};

const CHOICES: Readonly<Record<string, readonly string[]>> = {
  density: ['compact', 'standard', 'comfortable'],
  selection: ['none', 'single', 'multiple'],
  count: ['10', '50', '1000'],
};

async function getStreamBytes(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array<ArrayBuffer>> {
  const piped = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

/** The state as compressed text that is safe in a URL. */
export async function formatPermalinkState(
  state: PermalinkState,
): Promise<string> {
  const json = JSON.stringify({ v: PERMALINK_VERSION, ...state });
  const packed = await getStreamBytes(
    new TextEncoder().encode(json),
    new CompressionStream('deflate-raw'),
  );
  let binary = '';
  for (const byte of packed) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/** Whether a link entry sorts a column of the playground. */
function getSortValid(entry: unknown): boolean {
  const { field, direction } = (entry ?? {}) as Record<string, unknown>;
  return (
    PLAYGROUND_COLUMNS.some((column) => column.field === field) &&
    (direction === 'asc' || direction === 'desc')
  );
}

/** The check each entry of a list in the link has to pass. */
const ENTRIES: Readonly<Record<string, (entry: unknown) => boolean>> = {
  sort: getSortValid,
  selected: (key) => typeof key === 'string' || typeof key === 'number',
};

/** Keeps what the playground still offers and names what it does not. */
function getKnownState(found: Record<string, unknown>): {
  state: PermalinkState;
  notices: string[];
} {
  const state: PermalinkState = { ...PERMALINK_DEFAULTS };
  const notices: string[] = [];
  const drop = (name: string, value: unknown) =>
    notices.push(
      `ignored ${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
    );
  for (const [name, value] of Object.entries(found)) {
    if (name === 'v') continue;
    const isValid = Object.hasOwn(ENTRIES, name) ? ENTRIES[name] : undefined;
    if (isValid && Array.isArray(value)) {
      const kept = value.filter((entry) => isValid(entry));
      value.filter((entry) => !isValid(entry)).forEach((e) => drop(name, e));
      Object.assign(state, { [name]: kept });
    } else if (
      (name === 'headers' && typeof value === 'boolean') ||
      (Object.hasOwn(CHOICES, name) &&
        typeof value === 'string' &&
        CHOICES[name]!.includes(value))
    )
      Object.assign(state, { [name]: value });
    else drop(name, value);
  }
  return { state, notices };
}

/** Reads a permalink; a broken or newer one gives the defaults and a notice. */
export async function parsePermalinkState(
  text: string,
): Promise<{ state: PermalinkState; notices: string[] }> {
  const failed = (notice: string) => ({
    state: { ...PERMALINK_DEFAULTS },
    notices: [notice],
  });
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = await getStreamBytes(
      bytes,
      new DecompressionStream('deflate-raw'),
    );
    const found = JSON.parse(new TextDecoder().decode(json)) as Record<
      string,
      unknown
    >;
    if (found.v !== PERMALINK_VERSION)
      return failed(
        `This link has version ${String(found.v)}; this page reads version ${PERMALINK_VERSION}. The defaults are shown.`,
      );
    return getKnownState(found);
  } catch {
    return failed('This link could not be read. The defaults are shown.');
  }
}
