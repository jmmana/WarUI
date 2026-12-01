import {
  createTreeData,
  TreeDataError,
  type TreeChangeRecord,
  type TreeDataSource,
  type TreeDataStore,
  type TreeEmission,
  type TreeItem,
  type TreeKey,
  type TreeObserver,
  type TreeSourceMode,
} from '@warlockcode/warui-core';
import { action } from './grid-demo.js';

export const folderTree: readonly TreeItem[] = [
  {
    key: 'docs',
    label: 'Documents',
    children: [
      { key: 'docs-reports', label: 'Reports' },
      { key: 'docs-invoices', label: 'Invoices' },
    ],
  },
  { key: 'media', label: 'Media', children: [{ key: 'media-photos', label: 'Photos' }] },
  { key: 'archive', label: 'Archive' },
];

/** Renders items as an indented text outline. */
export function renderOutline(items: readonly TreeItem[], depth = 0): string {
  return items
    .map((item) => {
      const line = `${'  '.repeat(depth)}${String(item.label ?? item.key)}`;
      return item.children?.length
        ? `${line}\n${renderOutline(item.children, depth + 1)}`
        : line;
    })
    .join('\n');
}

/** Lists every key in display order with its depth. */
export function flattenKeys(
  items: readonly TreeItem[],
  depth = 0,
): { key: TreeKey; label: string; depth: number }[] {
  return items.flatMap((item) => [
    { key: item.key, label: String(item.label ?? item.key), depth },
    ...flattenKeys(item.children ?? [], depth + 1),
  ]);
}

/** Finds a node's parent and index among its siblings. */
export function findPosition(
  items: readonly TreeItem[],
  key: TreeKey,
  parentKey?: TreeKey,
): { parentKey?: TreeKey; index: number } | undefined {
  for (const [index, item] of items.entries()) {
    if (item.key === key)
      return { index, ...(parentKey === undefined ? {} : { parentKey }) };
    const inner = findPosition(item.children ?? [], key, item.key);
    if (inner) return inner;
  }
  return undefined;
}

/** Applies `count` changes: mostly adds, with every tenth change moving the previous node. */
export function applyBulkChanges(
  store: TreeDataStore,
  count: number,
  failAt?: number,
): void {
  for (let i = 0; i < count; i++) {
    if (i === failAt) throw new Error(`Injected failure at change ${i}`);
    if (i % 10 === 9)
      store.moveNode(`n${i - 1}`, { parentKey: 'archive' });
    else store.addNodes([{ key: `n${i}`, label: `Node ${i}` }], { parentKey: 'imported' });
  }
}

export interface StreamSimulator {
  readonly source: TreeDataSource;
  tick(): void;
  setPaused(paused: boolean): void;
  setIntervalMs(ms: number): void;
}

/** A simulated stream that emits one change per interval, as a snapshot or a change record. */
export function createStreamSimulator(
  getMode: () => TreeSourceMode,
  intervalMs = 2000,
  log: (message: string) => void = () => undefined,
): StreamSimulator {
  let observer: TreeObserver<TreeEmission> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let paused = false;
  let interval = intervalMs;
  let counter = 0;
  let items: TreeItem[] = [];

  const snapshot = (): readonly TreeItem[] => [
    { key: 'stream', label: 'Stream', children: items },
  ];
  const restart = () => {
    if (timer !== undefined) clearInterval(timer);
    timer = observer && !paused ? setInterval(tick, interval) : undefined;
  };
  function tick(): void {
    if (!observer) return;
    counter++;
    const first = items[0];
    const last = items[items.length - 1];
    let record: TreeChangeRecord;
    if (counter % 5 === 0 && first && items.length > 1) {
      record = { op: 'remove', key: first.key };
      items = items.slice(1);
    } else if (counter % 3 === 0 && last) {
      const label = `${String(last.label)} (updated)`;
      record = { op: 'update', key: last.key, patch: { label } };
      items = [...items.slice(0, -1), { ...last, label }];
    } else {
      const key = `event-${counter}`;
      const label = `Event ${counter}`;
      record = { op: 'add', key, parentKey: 'stream', fields: { label } };
      items = [...items, { key, label }];
    }
    log(`emit #${counter}: ${record.op} (${getMode()})`);
    observer.next(getMode() === 'snapshot' ? snapshot() : record);
  }

  return {
    source: {
      subscribe(next) {
        observer = next;
        log('Source subscribed.');
        restart();
        return () => {
          observer = undefined;
          restart();
          log('Source unsubscribed.');
        };
      },
    },
    tick,
    setPaused(next) {
      paused = next;
      restart();
    },
    setIntervalMs(ms) {
      interval = ms;
      restart();
    },
  };
}

function element<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  tag: K,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function checkbox(
  document: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const wrapper = element(document, 'label');
  const input = element(document, 'input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

function appendLog(target: HTMLElement, message: string): void {
  target.append(`${message}\n`);
  target.scrollTop = target.scrollHeight;
}

/** F13: a simulated stream next to an event log. */
export function mountStreamDemo(root: HTMLElement): () => void {
  const document = root.ownerDocument;
  const outline = element(document, 'pre');
  outline.setAttribute('aria-label', 'Tree outline');
  const log = element(document, 'pre');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'off');
  const write = (message: string) => appendLog(log, message);

  let mode: TreeSourceMode = 'changeRecords';
  const store = createTreeData({
    data: [{ key: 'stream', label: 'Stream' }],
    sourceMode: mode,
  });
  const simulator = createStreamSimulator(() => mode, 2000, write);
  const render = () => {
    outline.textContent = renderOutline(store.getData());
  };
  store.on('dataChange', (change) => {
    write(`dataChange (${change.origin}): ${change.summary}`);
    render();
  });
  store.on('dataError', (event) => write(`dataError (${event.source}): ${String(event.error)}`));
  store.setDataSource(simulator.source);

  let paused = false;
  const pause = action(document, 'Pause', () => {
    paused = !paused;
    simulator.setPaused(paused);
    pause.textContent = paused ? 'Resume' : 'Pause';
  });
  const modeButton = action(document, `sourceMode: ${mode}`, () => {
    mode = mode === 'snapshot' ? 'changeRecords' : 'snapshot';
    store.setSourceMode(mode);
    modeButton.textContent = `sourceMode: ${mode}`;
  });
  const rate = element(document, 'input');
  rate.type = 'range';
  rate.min = '200';
  rate.max = '5000';
  rate.step = '200';
  rate.value = '2000';
  rate.setAttribute('aria-label', 'Emit interval in milliseconds');
  rate.addEventListener('input', () => simulator.setIntervalMs(Number(rate.value)));
  const disconnect = action(document, 'Disconnect', () => {
    store.setDataSource(undefined);
    disconnect.disabled = true;
    write('Disconnected.');
  });

  render();
  root.append(
    pause,
    modeButton,
    rate,
    disconnect,
    element(document, 'h4', 'Tree'),
    outline,
    element(document, 'h4', 'Event log'),
    log,
  );
  return () => store.destroy();
}

/** F14: a folder tree with a toolbar acting on the selected node. */
export function mountMutationDemo(root: HTMLElement): () => void {
  const document = root.ownerDocument;
  const store = createTreeData({ data: folderTree });
  const outline = element(document, 'pre');
  outline.setAttribute('aria-label', 'Tree outline');
  const log = element(document, 'pre');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'off');
  const picker = element(document, 'select');
  picker.setAttribute('aria-label', 'Focused node');
  const nameInput = element(document, 'input');
  nameInput.setAttribute('aria-label', 'New name');
  nameInput.value = 'Renamed';
  const parentInput = element(document, 'input');
  parentInput.setAttribute('aria-label', 'Target parent key');
  parentInput.placeholder = 'parent key';
  let counter = 0;

  const render = () => {
    const keep = picker.value;
    outline.textContent = renderOutline(store.getData());
    picker.replaceChildren(
      ...flattenKeys(store.getData()).map((entry) => {
        const option = element(document, 'option', `${'· '.repeat(entry.depth)}${entry.label}`);
        option.value = String(entry.key);
        return option;
      }),
    );
    if (keep && store.has(keep)) picker.value = keep;
  };
  store.on('dataChange', (change) => {
    appendLog(log, `dataChange: ${change.summary}`);
    render();
  });
  const run = (work: (focus: string) => void) => () => {
    try {
      work(picker.value);
    } catch (error) {
      appendLog(
        log,
        error instanceof TreeDataError ? `${error.code}: ${error.message}` : String(error),
      );
    }
  };
  const move = (delta: number) =>
    run((focus) => {
      const at = findPosition(store.getData(), focus);
      if (at)
        store.moveNode(focus, {
          ...(at.parentKey === undefined ? {} : { parentKey: at.parentKey }),
          index: at.index + delta,
        });
    });

  render();
  root.append(
    picker,
    action(document, 'Add child', run((focus) => {
      store.addNodes([{ key: `folder-${++counter}`, label: 'New folder' }], { parentKey: focus });
    })),
    action(document, 'Add sibling', run((focus) => {
      const at = findPosition(store.getData(), focus);
      if (!at) return;
      store.addNodes([{ key: `folder-${++counter}`, label: 'New folder' }], {
        ...(at.parentKey === undefined ? {} : { parentKey: at.parentKey }),
        index: at.index + 1,
      });
    })),
    nameInput,
    action(document, 'Rename', run((focus) => {
      store.updateNode(focus, { label: nameInput.value });
    })),
    action(document, 'Delete', run((focus) => {
      store.removeNodes([focus]);
    })),
    action(document, 'Move up', move(-1)),
    action(document, 'Move down', move(1)),
    parentInput,
    action(document, 'Move to parent', run((focus) => {
      store.moveNode(focus, parentInput.value ? { parentKey: parentInput.value } : {});
    })),
    outline,
    element(document, 'h4', 'Event log'),
    log,
  );
  return () => store.destroy();
}

/** F15: counters for render passes and events, with batch, error and rollback controls. */
export function mountBatchDemo(root: HTMLElement): () => void {
  const document = root.ownerDocument;
  const initial: readonly TreeItem[] = [
    { key: 'imported', label: 'Imported' },
    { key: 'archive', label: 'Archive' },
  ];
  const store = createTreeData({ data: initial });
  const counters = element(document, 'p');
  const outline = element(document, 'pre');
  outline.setAttribute('aria-label', 'Tree outline');
  const status = element(document, 'p');
  status.setAttribute('role', 'status');
  let useBatch = true;
  let inject = false;
  let rollback = true;
  let events = 0;
  let renders = 0;

  const showCounters = () => {
    counters.textContent = `Render passes: ${renders} · dataChange events: ${events}`;
  };
  store.on('dataChange', (change) => {
    events++;
    renders++;
    outline.textContent = renderOutline(store.getData());
    status.textContent = change.summary;
    showCounters();
  });

  const apply = action(document, 'Apply 500 changes', () => {
    store.setData(initial);
    events = 0;
    renders = 0;
    const work = () => applyBulkChanges(store, 500, inject ? 250 : undefined);
    try {
      if (useBatch) store.batch(work, { rollbackOnError: rollback });
      else work();
    } catch (error) {
      status.textContent = `${String(error)} — ${
        useBatch && rollback ? 'rolled back' : 'partial changes kept'
      }`;
    }
    showCounters();
  });

  showCounters();
  root.append(
    apply,
    checkbox(document, 'Use batch', true, (value) => (useBatch = value)),
    checkbox(document, 'Inject error midway', false, (value) => (inject = value)),
    checkbox(document, 'rollbackOnError', true, (value) => (rollback = value)),
    counters,
    status,
    outline,
  );
  return () => store.destroy();
}
