import type { Example } from './examples.js';
import { filterDateMatrix, type DateMatrixEntry } from './date-a11y-matrix.js';

type Values = Parameters<Example['render']>[1];

/** The live example of each feature; the matrix itself is not one of them. */
const scenarios = import.meta.glob<{ default: Example }>([
  '../examples/date-picker/DATE-A16-F*.ts',
  '!../examples/date-picker/DATE-A16-F28.ts',
]);

const HEADINGS = [
  'Feature',
  'Screen reader and browser',
  'Expected',
  'Observed',
  'Tester',
  'Date',
  'Version',
  'Known issue',
];

function make<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  node.textContent = text;
  return node;
}

/** The known issue of a row: a link to the tracker and the workaround. */
function issueCell(doc: Document, entry: DateMatrixEntry): HTMLElement {
  const cell = make(doc, 'td');
  if (!entry.issue) return cell;
  const link = make(doc, 'a', entry.issue);
  link.href = `https://github.com/jmmana/WarUI/issues/${entry.issue.slice(1)}`;
  cell.append(link, ` ${entry.note ?? ''}`);
  return cell;
}

function row(
  doc: Document,
  entry: DateMatrixEntry,
  select: (entry: DateMatrixEntry) => void,
): HTMLTableRowElement {
  const line = make(doc, 'tr');
  const name = make(doc, 'td');
  const open = make(doc, 'button', entry.interaction);
  open.type = 'button';
  open.dataset['feature'] = entry.feature;
  open.addEventListener('click', () => select(entry));
  name.append(open, entry.postponed ? ' (postponed, P2)' : '');
  const texts = [
    entry.reader,
    entry.expected,
    entry.observed,
    entry.tester,
    entry.date,
    entry.version,
  ];
  line.append(
    name,
    ...texts.map((text) => make(doc, 'td', text)),
    issueCell(doc, entry),
  );
  return line;
}

/** The filtered rows in a region that scrolls and can be reached by keyboard. */
function table(
  doc: Document,
  entries: readonly DateMatrixEntry[],
  select: (entry: DateMatrixEntry) => void,
): HTMLElement {
  const region = make(doc, 'div');
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', 'Screen reader test matrix');
  region.tabIndex = 0;
  region.style.cssText = 'overflow:auto;max-block-size:24rem';
  const grid = make(doc, 'table');
  grid.createCaption().textContent = `${entries.length} rows`;
  const head = grid.createTHead().insertRow();
  head.append(
    ...HEADINGS.map((text) => {
      const th = make(doc, 'th', text);
      th.scope = 'col';
      return th;
    }),
  );
  grid.createTBody().append(...entries.map((e) => row(doc, e, select)));
  region.append(grid);
  return region;
}

/** Runs axe on the live picker and says what it found. */
async function audit(live: HTMLElement, result: HTMLElement): Promise<void> {
  result.textContent = 'axe is running…';
  try {
    const { default: axe } = await import('axe-core');
    const { violations } = await axe.run(live);
    result.textContent = violations.length
      ? `axe: ${violations.length} violations: ${violations.map((v) => v.id).join(', ')}`
      : 'axe: 0 violations';
  } catch (error) {
    result.textContent = `axe could not run: ${String(error)}`;
  }
}

/** Shows the live example of a feature, with its default controls. */
async function launch(live: HTMLElement, feature: string): Promise<void> {
  const load = scenarios[`../examples/date-picker/DATE-A16-${feature}.ts`];
  if (!load) return;
  const { default: example } = await load();
  const holder = live.ownerDocument.createElement('div');
  live.replaceChildren(holder);
  await example.render(
    holder,
    Object.fromEntries(example.controls.map((c) => [c.name, c.default])),
  );
}

/** The matrix, filtered by the controls, over the picker of the selected row. */
export function renderDateMatrix(target: HTMLElement, values: Values): void {
  const doc = target.ownerDocument;
  const transcript = make(doc, 'p');
  transcript.setAttribute('role', 'status');
  const result = make(doc, 'p');
  result.setAttribute('role', 'status');
  const live = make(doc, 'div');
  const run = make(doc, 'button', 'Run axe on the demo now');
  run.type = 'button';
  run.addEventListener('click', () => void audit(live, result));
  const select = (entry: DateMatrixEntry): void => {
    transcript.textContent = `${entry.interaction}. Expected: ${entry.expected}`;
    result.textContent = '';
    void launch(live, entry.feature);
  };
  const entries = filterDateMatrix({
    reader: String(values['reader'] ?? ''),
    wcag: String(values['wcag'] ?? ''),
    knownOnly: values['knownOnly'] === true,
  });
  target.replaceChildren(
    table(doc, entries, select),
    transcript,
    run,
    result,
    live,
  );
  void launch(live, 'F01');
}
