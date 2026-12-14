/**
 * Options of `serverData` that wrap the loader (GRID-A04): a limit on the
 * requests running at once, operations the server does not run, the retained
 * rows during a refresh and a panel of the requests.
 */
import type {
  WarGridServerData,
  WarGridServerRequest,
  WarGridServerResult,
} from './element-server.js';

export interface ElementServerExtras<TRow extends object> {
  /** The data with the wrapped loader. */
  readonly data: WarGridServerData<TRow>;
  readonly destroy: () => void;
}

const notes = {
  en: {
    sort: 'Sorting applies to the rows loaded, not to the whole data set.',
    filter: 'Filters apply to the rows loaded, not to the whole data set.',
    requests: 'Requests',
    running: 'Running',
    failed: 'Failed',
    cancelled: 'Cancelled',
    last: 'Last request',
  },
  es: {
    sort: 'El orden se aplica a las filas cargadas, no a todos los datos.',
    filter:
      'Los filtros se aplican a las filas cargadas, no a todos los datos.',
    requests: 'Solicitudes',
    running: 'En curso',
    failed: 'Fallidas',
    cancelled: 'Canceladas',
    last: 'Última solicitud',
  },
};

export function wrapServerData<TRow extends object>(
  data: WarGridServerData<TRow>,
  frame: HTMLElement,
  locale: () => string,
): ElementServerExtras<TRow> {
  const doc = frame.ownerDocument;
  const text = () => (locale().startsWith('es') ? notes.es : notes.en);
  const releases: (() => void)[] = [];
  const stats = {
    requests: 0,
    running: 0,
    failed: 0,
    cancelled: 0,
    last: undefined as number | undefined,
  };

  // Notes for the operations the server does not run (F08, F11).
  const ops = data.operations;
  if (ops && (ops.sort === false || ops.filter === false)) {
    const note = doc.createElement('p');
    note.className = 'wg-server-note';
    note.setAttribute('role', 'note');
    note.textContent = [
      ops.sort === false ? (data.notes?.sort ?? text().sort) : '',
      ops.filter === false ? (data.notes?.filter ?? text().filter) : '',
    ]
      .filter(Boolean)
      .join(' ');
    frame.append(note);
    releases.push(() => note.remove());
  }

  // The panel of requests (F26).
  let panel: HTMLElement | undefined;
  const draw = () => {
    if (!panel) return;
    const t = text();
    const rows: [string, string][] = [
      [t.requests, String(stats.requests)],
      [t.running, String(stats.running)],
      [t.failed, String(stats.failed)],
      [t.cancelled, String(stats.cancelled)],
      [t.last, stats.last === undefined ? '-' : `${stats.last} ms`],
    ];
    panel.replaceChildren(
      ...rows.flatMap(([name, value]) => {
        const term = doc.createElement('dt');
        term.textContent = name;
        const detail = doc.createElement('dd');
        detail.textContent = value;
        return [term, detail];
      }),
    );
  };
  if (data.diagnostics) {
    panel = doc.createElement('dl');
    panel.className = 'wg-server-diagnostics';
    panel.setAttribute('role', 'status');
    frame.append(panel);
    releases.push(() => panel?.remove());
    draw();
  }

  // Stale rows stay in view and dim while the next ones load (F28).
  let loaded = false;
  const retain = (loading: boolean) => {
    if (!data.retainRows) return;
    frame.classList.toggle('wg-retain', loaded);
    frame.classList.toggle('wg-stale', loading && loaded);
  };
  releases.push(() => frame.classList.remove('wg-retain', 'wg-stale'));

  // At most `maxConcurrent` requests run; the rest wait, and leave when aborted (F17).
  const limit = data.maxConcurrent;
  let active = 0;
  const waiting: (() => void)[] = [];
  const turn = (signal: AbortSignal) =>
    new Promise<void>((go, stop) => {
      const start = () => {
        active++;
        go();
      };
      if (limit === undefined || active < limit) return start();
      const entry = () => {
        signal.removeEventListener('abort', leave);
        start();
      };
      const leave = () => {
        waiting.splice(waiting.indexOf(entry), 1);
        stop(new DOMException('Aborted', 'AbortError'));
      };
      signal.addEventListener('abort', leave, { once: true });
      waiting.push(entry);
    });

  const load = async (
    request: WarGridServerRequest,
  ): Promise<WarGridServerResult<TRow>> => {
    const sent: WarGridServerRequest = {
      ...request,
      ...(ops?.sort === false && { sort: [] }),
      ...(ops?.filter === false && { filterModel: {}, quickFilter: '' }),
    };
    stats.requests++;
    await turn(request.signal).catch((error: unknown) => {
      stats.cancelled++;
      draw();
      throw error;
    });
    stats.running++;
    retain(true);
    draw();
    const began = Date.now();
    try {
      const result = await data.load(sent);
      if (request.signal.aborted) stats.cancelled++;
      else loaded = true;
      return result;
    } catch (error) {
      if (request.signal.aborted) stats.cancelled++;
      else stats.failed++;
      throw error;
    } finally {
      stats.running--;
      stats.last = Date.now() - began;
      active--;
      waiting.shift()?.();
      retain(stats.running > 0);
      draw();
    }
  };

  return {
    data: { ...data, load },
    destroy: () => {
      for (const release of releases.splice(0)) release();
    },
  };
}
