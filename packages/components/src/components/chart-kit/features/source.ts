/* `source` of the chart base: asks for the records and reports the result. */
import type { ChartElementHost } from '../chart-element-host.js';

/** Waits for the records of one request; a newer request wins. */
export async function handleSource(host: ChartElementHost, abort: AbortController): Promise<void> {
  try {
    const records = await host.source!(abort.signal);
    if (abort.signal.aborted) return;
    host.sourceData = records;
    host.sourceState = '';
    host.emit('load', { count: records.length });
  } catch (error) {
    if (abort.signal.aborted) return;
    host.sourceState = 'error';
    host.emit('data-error', { message: String(error) });
  }
}
