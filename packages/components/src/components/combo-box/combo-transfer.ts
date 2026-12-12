/**
 * Moves data fetched on the server to the client without a second request. The server writes
 * a JSON script element next to the combo box; the client reads and removes it.
 */
export function writeTransfer(id: string, data: unknown): string {
  const json = JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026');
  return `<script type="application/json" data-war-transfer="${id.replace(/[^\w-]/g, '')}">${json}</script>`;
}

/** Reads what the server wrote. Returns `undefined` when there is nothing to reuse. */
export function readTransfer<T>(
  id: string,
  root: ParentNode = document,
): T | undefined {
  const node = root.querySelector(
    `script[data-war-transfer="${id.replace(/[^\w-]/g, '')}"]`,
  );
  if (!node?.textContent) return undefined;
  try {
    return JSON.parse(node.textContent) as T;
  } catch {
    return undefined;
  }
}

/** Options for a combo box: the transferred list when present, else the loader's. */
export async function optionsFromTransferOrLoader<T>(
  id: string,
  load: () => Promise<readonly T[]>,
  root: ParentNode = document,
): Promise<{ options: readonly T[]; fetched: boolean }> {
  const transferred = readTransfer<readonly T[]>(id, root);
  if (transferred) return { options: transferred, fetched: false };
  return { options: await load(), fetched: true };
}
