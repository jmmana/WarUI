/** Symmetric log mapping, shared by the charts. */

/** Linear near zero, logarithmic beyond `constant`: the mapping, its inverse and its ticks. */
export function getSymlogScale(options: { constant?: number | undefined }): {
  map(value: number): number;
  invert(position: number): number;
  ticks(min: number, max: number): number[];
} {
  const { constant } = options;
  const zone = constant && constant > 0 ? constant : 1;
  return {
    map: (v) => Math.sign(v) * Math.log10(1 + Math.abs(v) / zone),
    invert: (p) => Math.sign(p) * zone * (10 ** Math.abs(p) - 1),
    ticks(min, max) {
      const out = new Set<number>([0]);
      const reach = Math.max(Math.abs(min), Math.abs(max));
      for (let e = 0; zone * 10 ** e <= reach; e++) {
        if (zone * 10 ** e <= max) out.add(zone * 10 ** e);
        if (-zone * 10 ** e >= min) out.add(-zone * 10 ** e);
      }
      return [...out].sort((a, b) => a - b);
    },
  };
}
