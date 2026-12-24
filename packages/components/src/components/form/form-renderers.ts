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
  // Inside the line, not the line itself.
  if (line.querySelector(`#${CSS.escape(context.id)}`))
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
  const own =
    node instanceof Element &&
    (node.matches(CONTROLS) ? node : node.querySelector(CONTROLS));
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

/** The templates of one form's summary; a node is made once per message. */
export interface SummaryRenderers {
  getItem(entry: SummaryEntry, severity: 'error' | 'warning'): Node | undefined;
  getContainer(
    entries: readonly SummaryEntry[],
    title: string,
    id: string,
  ): Node | undefined;
}

const made = new WeakMap<FormController, Map<string, Node>>();

/** Keeps a node while its words do not change, so a focused link stays. */
function getKept(
  form: FormController,
  key: string,
  create: () => Node | undefined,
): Node | undefined {
  const nodes = made.get(form) ?? new Map<string, Node>();
  made.set(form, nodes);
  const node = nodes.get(key) ?? create();
  if (node) nodes.set(key, node);
  return node;
}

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

/** The summary templates of a form, ready for the lines that ask. */
export function getRenderers(form: FormController): SummaryRenderers {
  return {
    getItem(entry, severity) {
      const template = form.host.summaryItemTemplate;
      if (!template) return;
      const context = { ...getContext(entry), severity };
      const key = JSON.stringify([severity, entry.path, entry.message]);
      return getKept(form, key + context.label, () =>
        createItem(template, context, !!entry.focus),
      );
    },
    getContainer(entries, title, id) {
      const template = form.host.summaryTemplate;
      if (!template) return;
      const items = entries.map(getContext);
      const context: WarFormSummaryContext = {
        id,
        items,
        messages: entries.map((entry) => entry.message),
        severity: 'error',
        label: title,
        focus: () => items.find((item) => item.id)?.focus(),
      };
      const key = JSON.stringify(['all', title, context.messages]);
      const isLinked = entries.some((entry) => entry.focus);
      return getKept(form, key, () =>
        createContainer(template, context, isLinked),
      );
    },
  };
}
