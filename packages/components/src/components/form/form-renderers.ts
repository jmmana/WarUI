/**
 * The page's own look for messages (FORM-A05-F22). A template returns a node or
 * text; ids, `aria-describedby`, links, the live region and focus stay ours.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import type { SummaryEntry } from './form-summary.js';

/** What a template is given. */
export interface WarFormErrorContext {
  /** The id its output is found by: of a message line, an item or a title. */
  id: string;
  messages: readonly string[];
  severity: 'error' | 'warning';
  /** What the field is called; empty for a message of the whole form. */
  label: string;
  /** Takes the focus to the field, opening its section. */
  focus: () => void;
}

/** What the summary container is given: its title id and every item. */
export interface WarFormSummaryContext extends WarFormErrorContext {
  items: readonly WarFormErrorContext[];
}

/** Null or nothing keeps the default look. */
export type WarFormErrorTemplate<TContext = WarFormErrorContext> = (
  context: TContext,
) => Node | string | null | undefined;

const CONTROLS = 'a[href], button';

/** A template that throws shows the default look. */
function getMade<TContext>(
  template: WarFormErrorTemplate<TContext>,
  context: TContext,
): Node | string | undefined {
  try {
    return template(context) ?? undefined;
  } catch (error) {
    devWarn('war-form', `an error template threw: ${String(error)}`);
    return undefined;
  }
}

/** True when the node, or something inside it, has the id. */
const hasId = (node: Node | string, id: string): boolean =>
  node instanceof Element || node instanceof DocumentFragment
    ? (node as Element).id === id || !!node.querySelector(`#${CSS.escape(id)}`)
    : false;

/**
 * Writes the line of a field with `fieldErrorTemplate`. Its output takes the id
 * the field is described by; without it the line keeps the id around it.
 */
export function renderTemplatedLine(
  line: HTMLElement,
  template: WarFormErrorTemplate,
  context: WarFormErrorContext,
): boolean {
  const made = getMade(template, context);
  if (made === undefined) {
    line.id = context.id;
    return false;
  }
  line.replaceChildren(made);
  // Text has no element of its own: the line is what it describes.
  if (typeof made === 'string') line.id = context.id;
  // Inside the line, not the line itself.
  else if (line.querySelector(`#${CSS.escape(context.id)}`))
    line.removeAttribute('id');
  else {
    line.id = context.id;
    devWarn('war-form', 'fieldErrorTemplate left out context.id: wrapped.');
  }
  return true;
}

/** One item of the summary, with a link of ours when it brings none. */
function createItem(
  template: WarFormErrorTemplate,
  context: WarFormErrorContext,
  isLinked: boolean,
): Node | undefined {
  const made = getMade(template, context);
  if (made === undefined) return;
  const node = typeof made === 'string' ? new Text(made) : made;
  if (!isLinked) return node;
  const isSelf = node instanceof Element && node.matches(CONTROLS);
  // A fragment is no element, though it may hold a link.
  const own = isSelf
    ? node
    : (node as Partial<ParentNode>).querySelector?.(CONTROLS);
  const link = own || document.createElement('a');
  if (!own) {
    link.setAttribute('href', `#${context.id}`);
    link.setAttribute('part', 'summary-link');
    link.append(node);
  }
  link.addEventListener('click', (event) => {
    event.preventDefault();
    context.focus();
  });
  return own ? node : link;
}

const getContext = ({
  message,
  label = '',
  id = '',
  focus,
}: SummaryEntry): WarFormErrorContext => ({
  id,
  messages: [message],
  severity: 'error',
  label,
  focus: () => focus?.(),
});

/** The templates of a summary, for one drawing of it. */
export interface SummaryRenderers {
  getItem(entry: SummaryEntry, severity: 'error' | 'warning'): Drawn;
  getContainer(
    entries: readonly SummaryEntry[],
    title: string,
    id: string,
  ): Drawn;
}

/** What goes into the page: a node, or the nodes a fragment held. */
type Drawn = Node | Node[] | undefined;

interface Kept {
  template: unknown;
  node: Drawn;
  /** The entries of the last drawing: focus goes where they say now. */
  entries: readonly SummaryEntry[];
}

/** What each place that draws a summary showed last. */
const drawings = new WeakMap<object, Map<string, Kept>>();

/** A fragment empties on its first use: its nodes are kept instead. */
const getNodes = (node: Node | undefined): Drawn =>
  node instanceof DocumentFragment ? [...node.childNodes] : node;

/**
 * Keeps a node while its words and template do not change, so a focused link
 * stays. What this drawing does not ask for is forgotten.
 */
function getKeeper(place: object) {
  const before = drawings.get(place);
  const now = new Map<string, Kept>();
  drawings.set(place, now);
  return (
    template: unknown,
    entries: readonly SummaryEntry[],
    key: readonly string[],
    create: (kept: Kept) => Node | undefined,
  ): Drawn => {
    const words = entries.flatMap(({ path, message, label = '', id = '' }) => [
      path,
      message,
      label,
      id,
    ]);
    const name = JSON.stringify([...key, ...words]);
    const old = before?.get(name);
    const isSame = old?.template === template;
    const kept = isSame ? old! : { template, node: undefined, entries };
    kept.entries = entries;
    if (!isSame) kept.node = getNodes(create(kept));
    now.set(name, kept);
    return kept.node;
  };
}

const getLiveContext = (kept: Kept, index: number): WarFormErrorContext => ({
  ...getContext(kept.entries[index]!),
  focus: () => kept.entries[index]?.focus?.(),
});

/** The container of `summaryTemplate`, wrapped when it lacks id or links. */
function createContainer(
  template: WarFormErrorTemplate<WarFormSummaryContext>,
  context: WarFormSummaryContext,
  isLinked: boolean,
): Node | undefined {
  const node = getMade(template, context);
  if (node === undefined) return;
  const isWhole =
    hasId(node, context.id) &&
    (!isLinked || !!(node as Element).querySelector(CONTROLS));
  if (isWhole) return node as Node;
  devWarn('war-form', 'summaryTemplate left out the id or the links.');
  return;
}

/** The summary templates of a form, for one drawing at `place`. */
export function getRenderers(
  form: FormController,
  place: object,
): SummaryRenderers {
  const getKept = getKeeper(place);
  return {
    getItem(entry, severity) {
      const template = form.host.summaryItemTemplate;
      if (!template) return;
      return getKept(template, [entry], [severity], (kept) => {
        const context = { ...getLiveContext(kept, 0), severity };
        return createItem(template, context, !!entry.focus);
      });
    },
    getContainer(entries, title, id) {
      const template = form.host.summaryTemplate;
      if (!template) return;
      return getKept(template, entries, ['all', title], (kept) => {
        const items = entries.map((_, index) => getLiveContext(kept, index));
        const context: WarFormSummaryContext = {
          id,
          items,
          messages: entries.map((entry) => entry.message),
          severity: 'error',
          label: title,
          focus: () => items.find((item) => item.id)?.focus(),
        };
        const isLinked = entries.some((entry) => entry.focus);
        return createContainer(template, context, isLinked);
      });
    },
  };
}
