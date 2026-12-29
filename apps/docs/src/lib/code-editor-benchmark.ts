/**
 * The workloads of the code editor. They use only the public element, so the
 * same file measures the docs build and any published package.
 */
import type { Scenario, ScenarioInfo } from './benchmark/types.js';

type Editor = HTMLElement & {
  value: string;
  language: string;
  wrap: boolean;
  lineNumbers: boolean;
  updateComplete: Promise<unknown>;
  openFind(): Promise<void>;
};

const WORDS = ['select', 'total', 'from', 'orders', 'where', 'name', "'open'", '42', '-- note'];

/** The same seed always writes the same document. */
export function getDocument(lines: number, seed: number): string {
  let state = seed >>> 0;
  const next = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state >>> 16;
  };
  return Array.from({ length: lines }, () =>
    Array.from({ length: 2 + (next() % 5) }, () => WORDS[next() % WORDS.length]).join(' '),
  ).join('\n');
}

const getFrame = (view: Window): Promise<void> =>
  new Promise((done) => view.requestAnimationFrame(() => view.setTimeout(done, 0)));

/** A new editor, once its first line is painted. */
async function renderEditor(host: HTMLElement, value: string, wrap = false): Promise<Editor> {
  const editor = host.ownerDocument.createElement('war-code-editor') as Editor;
  Object.assign(editor, { language: 'sql', lineNumbers: true, wrap, value });
  host.replaceChildren(editor);
  const view = host.ownerDocument.defaultView!;
  const limit = performance.now() + 60_000;
  do {
    await editor.updateComplete;
    await getFrame(view);
    if (performance.now() > limit) throw new Error('The editor did not paint.');
  } while (!editor.shadowRoot?.querySelector('[part~="line"]'));
  return editor;
}

const getInput = (editor: Editor): HTMLTextAreaElement =>
  editor.shadowRoot!.querySelector('textarea')!;

/** Time of an action until the next frame. */
async function measureFrame(editor: Editor, act: () => void): Promise<number> {
  const start = performance.now();
  act();
  await editor.updateComplete;
  await getFrame(editor.ownerDocument.defaultView!);
  return performance.now() - start;
}

const documents = new Map<string, string>();
/** Generated once, so writing the text is never inside a measurement. */
function getText(lines: number, seed: number): string {
  const key = `${lines}:${seed}`;
  const text = documents.get(key) ?? getDocument(lines, seed);
  documents.set(key, text);
  return text;
}

async function measureOpen(host: HTMLElement, text: string, wrap = false): Promise<number> {
  host.replaceChildren();
  const start = performance.now();
  await renderEditor(host, text, wrap);
  return performance.now() - start;
}

/** The editor of the host when it already holds this text, so it is opened once. */
async function getEditor(host: HTMLElement, text: string): Promise<Editor> {
  const current = host.querySelector('war-code-editor') as Editor | null;
  return current?.value.length === text.length ? current : renderEditor(host, text);
}

async function measureScroll(host: HTMLElement, text: string): Promise<number> {
  const input = getInput(await getEditor(host, text));
  const start = performance.now();
  for (let step = 1; step <= 20; step += 1) {
    input.scrollTop = step * 3000;
    input.dispatchEvent(new Event('scroll'));
    void input.offsetHeight;
  }
  return (performance.now() - start) / 20;
}

async function measureType(host: HTMLElement, text: string): Promise<number> {
  const editor = await renderEditor(host, text);
  const input = getInput(editor);
  return measureFrame(editor, () => {
    input.setRangeText('a', 0, 0, 'end');
    input.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'a', inputType: 'insertText' }));
  });
}

async function measureSearch(host: HTMLElement, text: string): Promise<number> {
  const editor = await renderEditor(host, text);
  await editor.openFind();
  await editor.updateComplete;
  const field = editor.shadowRoot!.querySelector<HTMLInputElement>('[part~="find"] input')!;
  return measureFrame(editor, () => {
    field.value = 'orders';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function measureMemory(host: HTMLElement, text: string): Promise<number | null> {
  const memory = (performance as { memory?: { usedJSHeapSize: number } }).memory;
  if (!memory) return null;
  host.replaceChildren();
  const collect = (host.ownerDocument.defaultView as { gc?: () => void }).gc;
  collect?.();
  const before = memory.usedJSHeapSize;
  await renderEditor(host, text);
  collect?.();
  const after = (performance as { memory?: { usedJSHeapSize: number } }).memory!.usedJSHeapSize;
  return Math.max(0, after - before) / 1_048_576;
}

const MEASURES: Record<string, (host: HTMLElement, text: string) => Promise<number | null>> = {
  open: measureOpen,
  scroll: measureScroll,
  type: measureType,
  parse: (host, text) => measureOpen(host, text, true),
  search: measureSearch,
  memory: measureMemory,
};

/** The scenarios of the manifest with what measures each of them. */
export function getScenarios(manifest: readonly ScenarioInfo[]): Scenario[] {
  return manifest.map((info) => ({
    ...info,
    measure: (host, seed) => MEASURES[info.id]!(host, getText(info.size, seed)),
  }));
}
