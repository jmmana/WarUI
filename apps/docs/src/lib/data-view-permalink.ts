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

/** Keeps what the playground still offers and names what it does not. */
function getKnownState(found: Record<string, unknown>): {
  state: PermalinkState;
  notices: string[];
} {
  const state: PermalinkState = { ...PERMALINK_DEFAULTS };
  const notices: string[] = [];
  for (const [name, value] of Object.entries(found)) {
    const choices = CHOICES[name];
    const isKnown =
      (choices && choices.includes(String(value))) ||
      (name === 'headers' && typeof value === 'boolean') ||
      ((name === 'sort' || name === 'selected') && Array.isArray(value));
    if (isKnown) Object.assign(state, { [name]: value });
    else if (name !== 'v') notices.push(`ignored ${name}: ${String(value)}`);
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
