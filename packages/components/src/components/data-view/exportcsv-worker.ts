/**
 * `useWorker`: the CSV text of a part is written in a worker. The worker is made
 * from `getCsvField` itself, so both ways give the same text, and any failure
 * (no workers, a CSP without `blob:`) goes back to the main thread.
 */
import { getCsvField, type WarDataViewCsvOptions } from './exportdata-csv.js';
import { formatJsonText } from './exportjsontext.js';

/** A cell a worker can receive: objects are written as text before they are sent. */
function getSendable(value: unknown): unknown {
  if (typeof value === 'function' || typeof value === 'symbol') return String(value);
  return value && typeof value === 'object' && !(value instanceof Date) ? formatJsonText(value).content : value;
}

const createSource = (): string =>
  `const field=(${getCsvField.toString()});onmessage=({data})=>postMessage(data.rows.map((row)=>row.map((cell)=>field(cell,data.csv)).join(data.csv.delimiter??',')))`;

function createWorker(): Worker | undefined {
  try {
    const url = URL.createObjectURL(new Blob([createSource()], { type: 'text/javascript' }));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    return worker;
  } catch {
    return undefined;
  }
}

/** Turns rows into CSV lines off the main thread while it can. */
export function createCsvWorker(csv: WarDataViewCsvOptions, getLines: (rows: unknown[][]) => string[]) {
  let worker = createWorker();
  const stop = (): void => {
    worker?.terminate();
    worker = undefined;
  };
  return {
    stop,
    async getLines(rows: unknown[][]): Promise<string[]> {
      const current = worker;
      if (!current) return getLines(rows);
      return new Promise((resolve) => {
        const fallBack = (): void => {
          stop();
          resolve(getLines(rows));
        };
        current.onmessage = ({ data }: MessageEvent<string[]>) => resolve(data);
        current.onerror = (event) => {
          event.preventDefault();
          fallBack();
        };
        try {
          current.postMessage({ rows: rows.map((row) => row.map(getSendable)), csv });
        } catch {
          fallBack();
        }
      });
    },
  };
}
