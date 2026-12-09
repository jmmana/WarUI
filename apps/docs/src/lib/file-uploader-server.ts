/** In-page mock upload server for the WarFileUploader examples. */
import type { Transport } from '@warlockcode/warui';
import { sleep } from './file-uploader-samples.js';

export interface MockServer {
  transport: Transport;
  /** Fraction of requests that answer 503. */
  failRate: number;
  /** Makes every request fail until set back. */
  down: boolean;
  /** Never answers, to test timeouts. */
  stall: boolean;
  latency: number;
  /** Bytes per second the "network" sends. */
  speed: number;
  onRequest?: (line: string) => void;
}

export function createMockServer(
  options: Partial<
    Pick<MockServer, 'failRate' | 'latency' | 'speed' | 'onRequest'>
  > = {},
): MockServer {
  const server: MockServer = {
    failRate: 0,
    down: false,
    stall: false,
    latency: 150,
    speed: 200_000,
    ...options,
    transport: async (r) => {
      const part = r.chunk
        ? ` part ${String(r.chunk.index + 1)}/${String(r.chunk.count)}`
        : '';
      server.onRequest?.(
        `${r.method} ${r.url} ${r.name}${part} ${String(r.body.size)} B`,
      );
      if (server.stall)
        await new Promise<never>((_, reject) => {
          r.signal.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        });
      const steps = 4;
      for (let i = 1; i <= steps; i += 1) {
        await sleep(
          Math.max(
            10,
            (r.body.size / server.speed) * 250 + server.latency / steps,
          ),
        );
        if (r.signal.aborted) throw new Error('aborted');
        r.onProgress((r.body.size * i) / steps);
      }
      if (server.down || Math.random() < server.failRate) {
        const { UploadError } = await import('@warlockcode/warui');
        throw new UploadError('Service unavailable', 503);
      }
      return {
        status: 200,
        body: { id: `srv-${r.name}`, url: `/files/${r.name}` },
      };
    },
  };
  return server;
}
