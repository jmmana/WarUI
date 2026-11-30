import type { RemoteSource } from '@warlockcode/warui-core';

export interface Order {
  id: number;
  customer: string;
  total: number;
}

/** A simulated in-browser server. Latency is read at every request. */
export function simulatedServer(
  size: number,
  latency: () => number,
): RemoteSource<Order> {
  return {
    fetchWindow({ startIndex, endIndex }) {
      const end = Math.min(endIndex, size);
      const rows = Array.from(
        { length: Math.max(0, end - startIndex) },
        (_, i): Order => {
          const id = startIndex + i + 1;
          return { id, customer: `Customer ${id}`, total: 10 + (id % 90) };
        },
      );
      const result = { rows, totalCount: size };
      const wait = latency();
      if (!(wait > 0)) return result;
      return new Promise((resolve) => setTimeout(() => resolve(result), wait));
    },
  };
}
