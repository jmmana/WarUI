/** What is read from an audio file itself; only the on-demand peak reader needs it. */

/** Reduces samples to a fixed number of 0..1 peaks. */
export function getAudioPlayerPeaks(
  samples: ArrayLike<number>,
  count: number,
): number[] {
  const out: number[] = [];
  const size = Math.max(1, Math.floor(samples.length / Math.max(1, count)));
  for (let i = 0; i < count; i++) {
    let max = 0;
    for (let j = i * size; j < Math.min(samples.length, (i + 1) * size); j++)
      max = Math.max(max, Math.abs(samples[j] ?? 0));
    out.push(Math.min(1, max));
  }
  return out;
}

/** Reads title, artist and album from an ID3v2 tag. */
export function getAudioPlayerParseId3(bytes: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  if (String.fromCharCode(...bytes.slice(0, 3)) !== 'ID3') return out;
  const size =
    ((bytes[6] ?? 0) << 21) |
    ((bytes[7] ?? 0) << 14) |
    ((bytes[8] ?? 0) << 7) |
    (bytes[9] ?? 0);
  const names: Record<string, string> = {
    TIT2: 'title',
    TPE1: 'artist',
    TALB: 'album',
  };
  let at = 10;
  const end = Math.min(bytes.length, 10 + size);
  while (at + 10 < end) {
    const id = String.fromCharCode(...bytes.slice(at, at + 4));
    const len =
      ((bytes[at + 4] ?? 0) << 24) |
      ((bytes[at + 5] ?? 0) << 16) |
      ((bytes[at + 6] ?? 0) << 8) |
      (bytes[at + 7] ?? 0);
    if (!len || !/^[A-Z0-9]{4}$/.test(id)) break;
    const name = names[id];
    if (name)
      out[name] = new TextDecoder()
        .decode(bytes.slice(at + 11, at + 10 + len))
        .replace(/\0/g, '');
    at += 10 + len;
  }
  return out;
}
