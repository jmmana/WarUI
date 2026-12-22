/** Reads what a file really holds: its type from the first bytes and the pages of a PDF. */
const SIGNATURES: readonly [string, readonly number[]][] = [
  ['image/png', [0x89, 0x50, 0x4e, 0x47]],
  ['image/jpeg', [0xff, 0xd8, 0xff]],
  ['image/gif', [0x47, 0x49, 0x46, 0x38]],
  ['application/pdf', [0x25, 0x50, 0x44, 0x46]],
  ['application/zip', [0x50, 0x4b, 0x03, 0x04]],
];

/** Detects a type from the first bytes; undefined when unknown. */
export async function getSniffedType(file: Blob): Promise<string | undefined> {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return SIGNATURES.find(([, sig]) => sig.every((b, i) => head[i] === b))?.[0];
}

/** Counts pages and detects encryption in a PDF without a parser. */
export async function getPdfInfo(
  file: Blob,
): Promise<{ pages: number; protected: boolean }> {
  const text = new TextDecoder('latin1').decode(await file.arrayBuffer());
  return {
    pages: (text.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length,
    protected: /\/Encrypt\b/.test(text),
  };
}
