export function stateHash(state: unknown): string {
  let hash = 0x811c9dc5;
  const encoded = JSON.stringify(state);
  for (let index = 0; index < encoded.length; index++) {
    hash = Math.imul(hash ^ encoded.charCodeAt(index), 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
